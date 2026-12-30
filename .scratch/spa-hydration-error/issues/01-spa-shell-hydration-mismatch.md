# 01: Production build logs a hydration error on deep-linked URLs

**What to build:** Loading any app URL directly in a production build must hydrate without React errors. Today React reports a hydration mismatch (#418) because the prerendered SPA shell does not match the client's first render of the requested URL.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

## Affected URLs

Production build, with `BASE_PATH=/frost-cv`, fresh browser context:

| URL | Result |
| --- | --- |
| `/frost-cv/cvs` | error (text mismatch) |
| `/frost-cv/cvs/<existing id>` | error (HTML mismatch) |
| `/frost-cv/cvs/<unknown id>` | error (HTML mismatch) |
| `/frost-cv/nope` | error (text mismatch) |
| `/frost-cv/` | no error |

The dev server (`pnpm dev`, port 3000) shows no hydration error on `/cvs`, `/cvs/<unknown id>` or `/nope` (`/nope` only logs the expected 404 resource message).

## Reproduce

1. Build, preferably from a copy of the repo so `dist` is untouched: `BASE_PATH=/frost-cv pnpm build`.
2. Serve `dist/client` under `/frost-cv/`, answering every unknown path with `_shell.html` (the deploy workflow copies it to `index.html` and `404.html`, see `.github/workflows/deploy.yml`).
3. Open `/frost-cv/cvs` with the console open.
4. The console shows `Minified React error #418; ... args[]=text`.

For the readable message and component diff, build with `NODE_ENV=development BASE_PATH=/frost-cv pnpm exec vite build --mode development --minify false`.

For an existing CV: create one from `/cvs`, then open its URL directly in a new tab.

## User-visible impact

- Console error on each affected direct load.
- React discards the server HTML and regenerates the tree on the client (stated by the React message).
- The page still ends up showing the right heading ("Your CVs", "Page not found", or the CV title). No broken page was observed. A visual flash was not checked.

## Evidence

Unminified message: "Hydration failed because the server rendered text/HTML didn't match the client. As a result this tree will be regenerated on the client."

`/cvs` (`/nope` is the same with `+ Page not found`), component diff at `src/app/app-layout.tsx` `<h1>`:

```
+ Your CVs
- Frost CV
```

`/cvs/<unknown id>`, component diff on the sidebar wrapper and header:

```
+ --sidebar-width: "50vw"      - --sidebar-width: "24rem"
+ data-state="expanded"        - data-state="collapsed"
+ className="... h-d..."       (client only)
+ <button aria-label="Toggle sidebar">   - <h1>
```

(`+` is the client render, `-` is the server HTML.)

The prerendered `_shell.html` contains `<h1>Frost CV</h1>`, a collapsed 24rem sidebar and no sidebar toggle. The build log shows a single prerendered page, `/`.

The console error for `/cvs/<existing id>` was captured, but its component diff was not.

A build from before the 404 page (parent of 755a344, per an earlier check) logs the error on the same URLs, so that commit did not introduce it.

## Cause

Observed: one shell, prerendered for `/` (`vite.config.ts:18`, `spa: { enabled: true }`), is served for every URL, while `AppShell` renders route-dependent markup on the first client render:

- `src/app/app-layout.tsx:74` page title from router state (`useRoutePageTitle`, `:48`)
- `src/app/app-layout.tsx:71-73` `isCvEditor`, which drives the `SidebarProvider` `key`/`defaultOpen`/width/class (`:79-90`) and the sidebar toggle (`:103`)

The layout is rendered by the root `shellComponent` (`src/app/routes/__root.tsx:33`), so `ssr: false` on the child routes does not cover it.

Not the cause in this reproduction: stored theme or UI locale (fresh context, empty storage).

Hypotheses, not verified:

- For `/cvs/<unknown id>`, the client may first render with editor-route state before the not-found flag is set (the diff shows editor layout on the client while the final page is not-found).
- Why `/` has no error was not investigated (it matches the prerendered path, then redirects to `/cvs`).

Possible direction: make the first client render of `AppShell` identical to the shell, and apply route-dependent title and layout after hydration. Check that this does not remount the sidebar in a way that breaks the editor portal.

## Acceptance criteria

- [ ] A production build loads `/`, `/cvs`, `/cvs/<existing id>`, `/cvs/<unknown id>` and `/nope` directly with no hydration error, with and without `BASE_PATH=/frost-cv`
- [ ] Page titles, the editor sidebar (50vw, open, with toggle) and the not-found layout still behave as today
- [ ] No hydration error with a stored `fr` UI locale or a stored dark theme
- [ ] An automated test checks this against a production build if practical. The current Playwright config runs `pnpm dev` (`playwright.config.ts`), which does not show the error
