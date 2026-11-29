# UI guide

Rules for changing `ui/`. The architecture brief is the Web UI spec (`web-ui-m87`); this file only records what the tooling enforces.

## Layers

`src/routes` imports `src/domains` and `src/shared`. `src/domains/<name>` imports `src/shared` and itself. `src/shared` imports nothing above it. A domain never imports another domain or a route, and shared never imports a domain or a route. Use the `@` alias to reach a different folder, never a relative path that goes up two folders from a domain.

## Domain shape

`src/domains/<name>/` holds only `components/`, `hooks/` and `utils/`.

## Utils

Every `utils/` folder (shared or in a domain) is flat and holds only these files, each with an optional `.test.ts` beside it: `predicates.ts`, `filters.ts`, `selectors.ts`, `transforms.ts`, `comparators.ts`, `groupers.ts`, `formatters.ts`, `parsers.ts`. Any other name is a lint error. Adding a ninth kind is a deliberate decision, discussed first.

## Checks

`pnpm lint` enforces all of the above (`no-restricted-imports` plus the local `tektite/layout` rule in `eslint-rules/layout.js`). `pnpm test` runs Vitest over `src/**/utils/*.test.ts` only, in plain node with no DOM; there are no component tests and no coverage script, and it passes when there are no tests yet. `pnpm test:lint-rules` lints sample files to prove each rule fails and passes, so a change to the ESLint config cannot silently weaken them. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:lint-rules` and `pnpm build` before pushing.

## i18n

Lingui with source locale `en` and locales `en` and `es`. `src/shared/i18n/` owns the setup (`i18n.ts`, `I18nProvider`) and the committed `.po` catalogs in `src/shared/i18n/locales/`; the app root activates `en` before rendering. Write user-facing strings with the Lingui macros (`Trans`, `useLingui`) and run `pnpm i18n:extract` to update the catalogs. There is no compile step: the Vite plugin loads the `.po` files directly and splits one chunk per locale. `pnpm i18n:check` extracts and fails if the catalogs changed, so commit the catalogs with the code that changed them; CI runs it.

## API client

`pnpm codegen` runs Hey API (`openapi-ts.config.ts`) on the repo-root `../openapi.json`, the only input and read in place, never copied, so no server is needed. It writes types, the fetch client, the SDK and TanStack Query hooks to `src/shared/api/generated/`, which is gitignored, ignored by ESLint and never edited by hand. `pnpm dev`, `build`, `typecheck` and `lint` run it first, so CI needs no extra step. The base URL comes from `VITE_API_URL` and defaults to `http://127.0.0.1:7878` (`src/shared/api/client.ts`). After the API changes, run `make openapi` at the repo root, commit `openapi.json`, then `pnpm codegen`.
