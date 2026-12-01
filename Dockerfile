FROM golang:1.26-bookworm AS go-build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /out/tektite ./cmd/tektite

FROM node:22-bookworm-slim AS seed
RUN apt-get update && apt-get install -y --no-install-recommends git && rm -rf /var/lib/apt/lists/*
RUN git config --global user.name demo && git config --global user.email demo@example.com
COPY --from=go-build /out/tektite /usr/local/bin/tektite
WORKDIR /seed
COPY ui/e2e/support/fixture.ts ./fixture.ts
RUN node --input-type=module -e "import { createFixtureRepo } from './fixture.ts'; import { cpSync } from 'node:fs'; cpSync(createFixtureRepo('/usr/local/bin/tektite', 'human:demo').root, '/demo-repo', { recursive: true });"

FROM node:22-bookworm-slim AS ui-build
ARG API_URL=http://localhost:7878
ENV VITE_API_URL=$API_URL
RUN corepack enable
WORKDIR /app
COPY openapi.json ./openapi.json
COPY ui ./ui
WORKDIR /app/ui
RUN pnpm install --frozen-lockfile && pnpm build

FROM debian:bookworm-slim AS api
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=go-build /out/tektite /usr/local/bin/tektite
COPY --from=seed /demo-repo /demo-repo
RUN git config --global --add safe.directory /demo-repo
ENV TKT_ACTOR=human:demo
EXPOSE 7878
ENTRYPOINT ["tektite", "--root", "/demo-repo", "serve", "--addr", "0.0.0.0:7878", "--actor", "human:demo"]
CMD ["--cors-origin", "http://localhost:5173"]

FROM nginxinc/nginx-unprivileged:alpine AS ui
COPY --from=ui-build /app/ui/dist /usr/share/nginx/html
EXPOSE 8080

FROM golang:1.26-bookworm AS api-dev
RUN apt-get update && apt-get install -y --no-install-recommends git && rm -rf /var/lib/apt/lists/*
RUN go install github.com/air-verse/air@v1.61.7
COPY --from=seed /demo-repo /demo-repo
RUN git config --global --add safe.directory /demo-repo
WORKDIR /src
ENV TKT_ACTOR=human:demo
EXPOSE 7878
CMD ["air", "-build.cmd", "go build -o /tmp/tektite ./cmd/tektite", "-build.bin", "/tmp/tektite", "-build.args_bin", "--root,/demo-repo,serve,--addr,0.0.0.0:7878,--actor,human:demo,--cors-origin,http://localhost:5173", "-log.main_only", "true", "-build.include_ext", "go", "-build.exclude_dir", "ui,bin,docs,.tektite,.git"]
