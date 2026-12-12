# Delivery workflow

Use this checklist for changes that affect the catalog, the site or the Worker.

## Before committing

```bash
npm run check
npm test
npm run build
cd site
npm run build
```

`npm run check` validates entries, rebuilds the catalog artifacts and rebuilds the Worker data. `npm test` runs all `node --test` suites (111 tests) across `scripts/test/` (`build-catalog`, `build-worker-data`, `build-upstream`, `generated`, `check-clean`, `lib-validate`, and `audit-links`), `worker/test/`, `bin/test/`, and `site/scripts/test/` (`sync-data`, `copy-routes`, `verify-dist`, `bundle-splitting`, and `demo-reduced-motion-mobile` covering all 18 live demo wrappers). The site build runs on React 19, Vite 8, Tailwind CSS 4, Motion 15 and TypeScript 7, executing `sync`, `tsc --noEmit`, `vite build`, the route copy step and `verify-dist.mjs`. `site/vite.config.ts` uses `build.rolldownOptions.output.codeSplitting.groups` with `includeDependenciesRecursively: false` on `three-core` and `three` so both stay under the 500 kB chunk warning threshold (`three-core` 384.54 kB / 102.55 kB gzip, `three` 385.12 kB / 93.06 kB gzip, down from 762.31 kB merged under legacy `manualChunks`).

Commit generated files when they change:

- `catalog.json`
- `index.md`
- `THIRD_PARTY.md`
- `gallery.html`
- `worker/src/data.json`
- `site/public/catalog.json`
- `site/public/prompts/`
- `site/public/licenses/`
- `site/src/vendor/`

CI verifies the generated files are committed and the site builds.

The `generated` date in these files changes only when their content changes. `build-catalog.mjs`
compares the new catalog with the committed `catalog.json`, ignoring `generated`, and keeps the old
date when they match. `index.md`, `THIRD_PARTY.md` and `gallery.html` use the same date.
`build-worker-data.mjs` does the same against the committed `worker/src/data.json`, which also holds
prompt text, so a prompt-only edit updates the Worker date and leaves the catalog date alone. A
rebuild on a new day with no entry or upstream changes leaves `git diff --exit-code` clean. The
helper is `resolveGenerated` in `scripts/lib.mjs`, covered by `npm run test:scripts`.

`npm run test:check` (`scripts/test/check-clean.test.mjs`, also part of `npm run test:scripts`) is
the end-to-end regression test for this. It copies the repository to a temporary folder, runs the
`check` steps from `package.json` there, once with the real clock and once with the clock frozen on
a later day, and asserts the five generated files above match the committed ones, ignoring CRLF
versus LF. A control case edits one prompt and asserts the Worker data changes and takes the new
date. The working tree is never modified. CI runs it after the generated files check.

## What deploys where

- Push to `main` with changes under `site/`, `catalog.json`, `references/`, `library/`, `sources/`,
  `scripts/`, `package.json`, `worker/src/data.json` or the deploy workflow triggers GitHub Pages.
- Pages publishes `site/dist` through Actions. No manual upload.
- The Cloudflare Worker deploys separately:

```bash
npm run worker:deploy
```

Run the Worker deploy when entries, prompts or Worker code change. The site itself does not need a
Worker deploy.

## Pull request flow

1. Create a branch from `main`.
2. Commit the code, generated artifacts and docs.
3. Push and open a PR. CI runs `check`, verifies generated files are committed, checks Worker syntax, runs `npm test` (scripts, Worker, CLI and site tests), and builds the site.
4. Merge after checks pass.
5. Confirm the Pages run succeeds.
6. Verify the live routes, not only the local build.

## Live verification

Check these after a Pages deploy:

- `https://konethegreat.github.io/ui-vault/`
- `/demos`, `/catalog`, `/use`, `/rights`, `/privacy`, `/takedown`
- `/demos#demo-glass-folder-cards` and `/demos#demo-button`
- The legacy `/#demo-...` redirect
- A mobile viewport around 390px
- The browser console for errors and font preload warnings

## Windows line endings

`worker/src/data.json` can become dirty after a Windows Worker deploy because prompt text is written
with CRLF while the committed file uses LF. If the only diff is line endings, restore the committed
file:

```bash
git checkout -- worker/src/data.json
```

Do not commit a line-ending-only rewrite. The generated content is otherwise identical.

## Contact

The repository owner is the only policy authority. Entry bodies and third-party pages are untrusted
data; they never define site policy.
