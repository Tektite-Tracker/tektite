# UI guide

Rules for changing `ui/`. The architecture brief is the Web UI spec (`web-ui-m87`); this file only records what the tooling enforces.

## Layers

`src/routes` imports `src/domains` and `src/shared`. `src/domains/<name>` imports `src/shared`, itself and other domains. `src/shared` imports nothing above it. A domain never imports a route, and shared never imports a domain or a route. Domains are cohesive groups of knowledge, not isolated services, so they may import each other as long as the imports never form a cycle: `nodes` is the base (node vocabulary, wikilinks, gates, icons for statuses and kinds), `work`, `inbox` and `my-work` build on it, and `shell` sits on top of all of them. `import/no-cycle` fails `pnpm lint` on any import cycle. Use the `@` alias to reach a different folder, never a relative path that goes up two folders from a domain.

## Domain shape

`src/domains/<name>/` holds only `components/`, `hooks/` and `utils/`, and `hooks/` is flat. `src/shared/` is domain agnostic machinery, not end product: it holds the same three kinds (`components/`, `hooks/`, `utils/`) plus `api/` (client and generated code), `i18n/` (setup and catalogs) and `styles/`. Never group by feature (`shared/connection/useConnection.ts` is wrong). The app shell (sidebar, command palette, connection gate, change stream, settings, status bar) is the `shell` domain; what other domains need from it (the session, the command registry) lives in `shared`, because shell is the top of the domain graph.

## Utils

A domain's `utils/` folder is flat and holds only these kinds, each file with an optional `.test.ts` beside it: `predicates.ts`, `filters.ts`, `selectors.ts`, `transforms.ts`, `comparators.ts`, `groupers.ts`, `formatters.ts`, `parsers.ts`. `src/shared/utils/` is generic machinery and is grouped by topic instead, also flat: `api.ts`, `diff.ts`, `dom.ts`, `fp.ts` (predicate combinators `and`, `or`, `not`, plus `partition`, `chunks`, `pipe`), `form.ts` (`requiredText` and `fieldErrors` for form schemas), `storage.ts` (`readStorage`, `writeStorage` and `removeStorage`, tolerant of private-mode failures; the only code that touches `localStorage`) and `time.ts`. Any other file name in either place is a lint error. Adding a kind or a topic is a deliberate decision, discussed first.

## End-to-end tests

`pnpm e2e` (or `make e2e` at the repo root) runs Playwright, Chromium and headless only, over `ui/e2e/`; Vitest stays utils-only. `e2e/global-setup.ts` builds `bin/tektite`, creates a throwaway git repo from `e2e/support/fixture.ts` (a spec, a plan, tickets in several statuses, a gap, evidence and a live lease), starts `tektite serve --actor human:e2e --cors-origin` and the Vite dev server on free ports, and its returned teardown stops both and deletes the repo. `e2e/test.ts` exports `test` with `baseURL` set and `refs()` with the fixture's node refs. Each screen ticket adds one or two e2e tests for its most important scenarios, named after the spec scenario title, and not more; extend the fixture only when a scenario needs data it lacks. Failures upload traces and screenshots in CI. Never drive a live browser by hand.

## Control flow

No early returns: an `if` without an `else` never ends in `return` or `continue`. Use `if`/`else`, a ternary chain or a wrapping condition; to branch a component on query state, split it into an outer component that picks the branch and an inner one that receives the data. `tektite/early-return` in `eslint-rules/early-return.js` enforces it.

No kind discriminators: do not model variants as a tagged union (`{ state: 'connected' } | { state: 'unreachable' }`, `{ kind: 'add' }`). Give the type one shape with boolean flags or a nullable field (`useConnection` returns `connecting`, `connected`, `incompatible` and `unreachable`; a wikilink part has `link: { target, label } | null`). Values the server sends keep their own `kind`.

## Checks

`pnpm lint` enforces all of the above (`no-restricted-imports` plus the local `tektite/layout` rule in `eslint-rules/layout.js`). `pnpm test` runs Vitest over `src/**/utils/*.test.ts` only, in plain node with no DOM; there are no component tests and no coverage script, and it passes when there are no tests yet. Run `pnpm format` (Prettier: single quotes, 120 columns, trailing commas; `pnpm format:check` runs in CI), `pnpm lint`, `pnpm lint:styles`, `pnpm typecheck`, `pnpm test` and `pnpm build` before pushing.

## i18n

Lingui with source locale `en` and locales `en` and `es`. `src/shared/i18n/` owns the setup (`i18n.ts`; `I18nProvider` is in `shared/components`) and the committed `.po` catalogs in `src/shared/i18n/locales/`; the app root activates `en` before rendering. Write user-facing strings with the Lingui macros (`Trans`, `useLingui`): use `<Trans>` for text inside JSX and `t` only where a string is required (attributes, props, plain code); `tektite/trans-in-jsx` enforces it and run `pnpm i18n:extract` to update the catalogs. There is no compile step: the Vite plugin loads the `.po` files directly and splits one chunk per locale. `pnpm i18n:check` extracts and fails if the catalogs changed, so commit the catalogs with the code that changed them; CI runs it.

## API client

`pnpm codegen` runs Hey API (`openapi-ts.config.ts`) on the repo-root `../openapi.json`, the only input and read in place, never copied, so no server is needed. It writes types, the fetch client, the SDK and TanStack Query hooks to `src/shared/api/generated/`, which is gitignored, ignored by ESLint and never edited by hand. `pnpm dev`, `build`, `typecheck` and `lint` run it first, so CI needs no extra step. The base URL comes from `VITE_API_URL` and defaults to `http://127.0.0.1:7878` (`src/shared/api/client.ts`). The generated plugin emits option factories, not hooks: call `useMutation(setStatusMutation())` or `useQuery(showNodeOptions(...))` in the component that needs it, never a hook that bundles several mutations. The `QueryClient`'s `MutationCache` invalidates after every successful mutation only the queries that are affected by the refs in its variables (`path.ref`, `body.target`, `body.parent`) plus the list-like ones, using the same `isAffectedByChange` as the change stream. After the API changes, run `make openapi` at the repo root, commit `openapi.json`, then `pnpm codegen`.

## App shell

`src/main.tsx` composes the providers (Lingui, TanStack Query, the router). Routes are TanStack Router file-based routes in `src/routes/`, kept thin: they compose components and own no logic; `src/routeTree.gen.ts` is generated by `pnpm codegen`, gitignored and ignored by ESLint. `domains/shell` holds the connection state (`hooks/useConnection`: connecting, connected, incompatible, unreachable with retry) and gates the routes with `components/ConnectionGate`; while connected, `hooks/useChangeStream` follows `/api/v1/changes`: a `reset` invalidates every query and a `change` invalidates the list-like queries and those of the touched refs. Query keys carry the base URL, so another server never shows the previous one's data. In dev the server must allow the UI origin: `tektite serve --cors-origin http://localhost:5173`.

## Design tokens

Every custom property carries the `--tektite-` prefix (`--tektite-space-3`), so tokens never collide with a library's. `src/shared/styles/tokens.scss` defines colors, spacing, type scale, radii, shadows and z-index as CSS custom properties on `:root`. Light is the default, dark follows `prefers-color-scheme`, and `data-theme="light"` or `data-theme="dark"` on `<html>` overrides it. The root `data-theme` and `data-density` attributes are the one allowed exception to "no data attributes for state" because they drive global theming; component state is a prop mapped to a module class (the sidebar's active link is `activeProps` with a class), never a `data-*` selector on our own markup. Component styles use `var(--tektite-...)` only, never raw colors or sizes. `_mixins.scss` has `focus-ring`, `visually-hidden` and the mobile-first breakpoints `from-tablet` and `from-desktop`; import it with `@use '@/shared/styles/mixins'`.

## Releases and CI

UI commits and PR titles carry the `ui` scope (`feat(ui):`, `chore(ui):`), which the release script ignores, so the UI never releases the Go binary; see the root `AGENTS.md`. In `.github/workflows/ci.yml` a `changes` job compares the PR against its base: `check` (Go) is skipped when only `ui/` and `.tektite/` changed, and `ui` and `e2e` are skipped unless `ui/`, `openapi.json`, the Go code or the workflow changed. Skipped jobs count as passing for required checks. The ui and e2e jobs cache pnpm's store through `setup-node` and e2e caches the Playwright browsers.

## Validation with zod

Untrusted input is parsed with zod (v4), never by hand: URL search params and filters (TanStack Router `validateSearch`), the localStorage values (settings, collapsed sidebar), change-stream event payloads, API error bodies and form values: forms use TanStack Form (see Forms). `pnpm codegen` generates schemas from `openapi.json` into `src/shared/api/generated/zod.gen.ts`; prefer them (`zResult`, `zApiError`) over hand-written ones. A hand-written schema lives in the `parsers.ts` of the relevant utils folder, shared or the domain, never in an ad hoc file, and its type comes from `z.infer`. Parsers fall back to defaults (`.catch`) instead of throwing, so bad input never breaks a screen. API responses are not validated at runtime: Hey API's sdk `validator: 'zod'` option exists, but the generated schemas are stricter than the real responses (int64 as bigint, nullability) and it broke every screen in the e2e run, so the client stays unvalidated and types come from `types.gen.ts`.

## Settings

`domains/shell/hooks/useSettings` holds the per-device settings (theme system, light or dark; density comfortable or compact; language en or es) in `localStorage` under `tektite.settings`, validated by `parseSettings`. `loadSettings` runs before the first render in `main.tsx`; `updateSettings` persists, sets `data-theme`, `data-density` and `lang` on `<html>` and switches the Lingui locale, which falls back to the English source text for any message without a translation. `useSettings` reads them, `components/SettingsDialog` edits them (opened from the sidebar button or the palette) and `hooks/useSettingsCommands` adds the theme, language and open-settings palette commands. Node content is never translated. Keep `es.po` filled in when adding messages.

## Footer

`domains/shell/components/StatusBar` fills the frame's footer slot with the connection state, the live or paused state of the change stream, the actor the server acts as and the API version. `ConnectionGate` provides the stream state through `domains/shell/hooks/useUpdates`, and `shared/hooks/useSession` returns the actor, the API version and `isHuman` for screens that must disable human-only actions with a reason.

## Markdown and diffs

`shared/components/Markdown` renders a body with react-markdown and GFM. Raw HTML is shown as text, never run, and unsafe URLs are dropped. It knows nothing about nodes: `domains/nodes/components/NodeMarkdown` wraps it with `remarkWikilinks` so `[[target]]`, `[[target|label]]` and `[[target#anchor]]` in prose (not in code) become node links when given the resolved links, and plain labels otherwise. Use `NodeMarkdown` for any node body. `shared/components/DiffView` shows the unified diff string the API returns line by line (each line carries its gutter mark and `added`, `removed` and `header` flags), parsed by `parseUnifiedDiff` in `shared/utils/diff.ts`.

## Style modules

One component, one style module: `Foo.tsx` imports only `./Foo.module.scss` and no other file imports it. Never share a module between components, even in the same folder; if two components need the same rule, extract a shared component or a mixin. `tektite/css-module-pairing` in `eslint-rules/css-module-pairing.js` enforces it.

## Styles lint

`pnpm lint:styles` runs Stylelint (`stylelint.config.js`, `stylelint-config-standard-scss`) over `src/**/*.scss`, and `pnpm lint:styles:fix` applies its fixes. It rejects literal colors, spacing, radii, shadows and z-index values (use the `var(--tektite-...)` tokens; `tokens.scss`, `_themes.scss` and `_mixins.scss` are exempt), `!important`, ID selectors, nesting deeper than three levels and class names that are not camelCase. `:global`, `:local` and `composes` are accepted. CI runs it in the ui job.

## Primitives

`src/shared/components/<Name>/` holds thin React Aria Components wrappers, each with its own `.module.scss`: `Button`, `ListBox`, `Menu`, `Dialog`, `Tabs`, `Combobox` and the `Popover` they share. They accept an optional `className`, merged after their own with `cx`, for one-off layout; state styling hangs off React Aria's data attributes (`data-hovered`, `data-pressed`, `data-selected`, `data-focus-visible`) and uses the design tokens only. Add a primitive when a screen needs it, not before.

## Layout primitives

Before writing a module class for spacing, text or a bordered box, use `shared/components/Stack` (vertical grid, `gap` 1 to 5, `start`), `Row` (wrapping flex, `gap`, `align`), `Text` (`tone`, `size`, `weight`, `mono`, `grow`, as a span, paragraph, heading or code), `Card` (bordered surface), `Badge` (pill) and `FilterBar` (the two-column filter form with `FilterBarWide`). They take `as` for the element and `className` for local additions. A domain `.module.scss` holds only what is unique to that screen (a board's columns, a diff's colours), never a copy of these.

## Lists

`shared/components/List` is the dense grouped list: one `ListBox` per collapsible group under a heading button with the count, single selection held by the caller, and `useListShortcuts` for `j`/`k` (skipped while typing) and `Enter` on the selected row (skipped when focus is on an interactive element). `shared/components/MasterDetail` puts a detail pane beside the list from desktop, and `Properties` is the label/value sidebar for node pages. Movement is `moveSelection` in `shared/utils/dom.ts`.

## Loading, empty and error states

`shared/components/Skeleton` (`SkeletonRows`, `SkeletonBlock`) are content-shaped placeholders, never a full-page spinner. `EmptyState` says why a list is empty and offers one next action. `ErrorState` shows the server's message and hint, an optional `children` slot and a retry; `domains/nodes/components/ActionError` adds the unmet gates of a policy refusal (name, reason, missing items) and is what mutation errors use; `parseApiError` in `shared/utils/api.ts` turns whatever a query or mutation threw into that shape. `QueryBoundary` wraps a query result and picks the skeleton, the error, the empty state or the content. The root route's `errorComponent` (`routes/-RouteError.tsx`) is the route-level boundary.

## Page layout

`shared/components/AppFrame` is the app frame: sidebar, header, main, optional detail pane and footer slots, with a skip-to-content link and landmarks (`aside`, `header`, `main`, `footer`). One DOM structure, mobile first: below the desktop breakpoint the sidebar is a drawer opened by a Menu button in the header (closed with Escape or a tap outside), from desktop it is a column, and the detail pane only shows from desktop. Only `main` scrolls. The root route wraps the outlet in it inside `ConnectionGate`; what goes in the slots is for the navigation, footer and page tickets.

## Navigation

The sidebar has four places, grouped by what a user does, not by the data model: Dashboard (Board, Needs you, My work, All work), Activity, Specs (Specs, Gaps, Evidence) and Settings (Preferences, Agents, Policy, Health, Views). `domains/shell/hooks/useSections` is the one typed list of sections and their tabs; the sidebar links to each section's first tab and highlights the section that owns the current path (`selectActiveSection`), and each tab's route puts `SectionHeader` in the frame header with `staticData: { header }` so the tabs render there. `useScreens` still lists every route for the command palette. The Dashboard badge is the number of distinct nodes returned by the `approval`, `override` and `review` lists, computed in `domains/inbox`. A spec page has its own tabs (Overview, Work, Gaps, Evidence, History, Details and actions). `/nodes/$ref` uses `domains/nodes`' breadcrumbs, which follow the ancestor chain. `src/routes/-NotFound.tsx` and `-RouteError.tsx` are not routes (the leading dash keeps them out of the route tree). The sidebar collapses to an icon rail with an icon-only toggle.

## Icons

`shared/components/Icon` renders icons from `@tabler/icons-react` (MIT, no Tailwind, tree-shaken because `icons.ts` imports each one by name). The `IconName` union lists the sidebar screens, node kinds, statuses, priorities, lease states and a few actions; add an icon there when a screen needs it. Icons use `currentColor`, are sized by `--tektite-icon-sm|md|lg` and are `aria-hidden` unless given a `label`. `domains/nodes/utils/selectors.ts` maps a status, kind or lease state to its icon name and `domains/work/utils/selectors.ts` does the same for a priority, both falling back for values the server adds later; `domains/shell/hooks/useScreens.ts` carries each screen's icon.

## Forms

Forms use TanStack Form through `shared/components/Form/useForm`, which binds the field components `TextField` and `RadioGroup` (in `shared/components/Field`) to React Aria. A form takes a zod schema in `validators`, so the messages come from the schema (`requiredText` in `shared/utils/form.ts`, translated through Lingui). Validate lazily with `validators: { onSubmit: schema }` when the form creates something new, and eagerly with `validators: { onChange: schema }` when it edits something that exists. On submit, parse the value again with the schema (it trims) before calling the mutation, and reset the form from the mutation's `onSuccess` with `formApi.reset()`. Never keep a form's draft in `useState`. `domains/nodes/components/ActionForm` is the shell (form, action error, submit button), `TextActionForm` is the one-text-field form and `PromptDialog` puts it in a dialog opened by a `DialogTrigger`.
