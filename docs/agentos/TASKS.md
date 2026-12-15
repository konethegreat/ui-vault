# Tasks

Execute tasks in order. Each checkbox is sized for a single pull request on its own branch. Tick the completed task and append one line to `docs/agentos/REPORT.md` in each PR.

## Phase 1: Stabilize CI and Deterministic Catalog Builds

- [x] Update `scripts/build-catalog.mjs` and `scripts/build-worker-data.mjs` so `generated` timestamps only update when catalog or worker content changes (or add a `--check` mode), preventing `git diff --exit-code` CI failures on new dates.
- [x] Add a regression test verifying `npm run check` leaves generated files clean when no entries or upstream files changed.
- [x] Audit `.gitattributes` and Windows CRLF behavior for `worker/src/data.json` so local Windows runs of `npm run check` do not introduce line-ending noise.

## Phase 2: Add Unit Tests for Scripts, CLI, and Worker HTTP API

- [x] Add `node --test` unit tests for `scripts/lib.mjs` and `scripts/validate.mjs` covering frontmatter parsing, rights/license rules, and prompt validation.
- [x] Add `node --test` unit tests for `worker/src/search.js` covering `filterEntries`, `filterComponents`, `getEntry`, and `publicEntry`.
- [x] Add `node --test` unit tests for `worker/src/index.js` covering `/api/health`, `/api/entries`, `/api/entries/:id`, `/api/entries/:id/prompt`, `/api/components`, CORS headers, and 404/405 responses.
- [x] Add `node --test` unit tests for `bin/ui-vault.mjs` covering `list`, `search`, `show`, `prompt`, `--json` output, and local `catalog.json` fallback.
- [x] Update `package.json` and `.github/workflows/check.yml` to run all root `node --test` suites on every PR and push to `main`.

## Phase 3: Site Verification, Bundle Optimization, and Link Hygiene

- [x] Add a post-build verification script in `site/scripts/` that asserts all expected static route entry points (`demos`, `catalog`, `use`, `rights`, `privacy`, `takedown`, `404.html`), `catalog.json`, `prompts/`, and `licenses/` exist in `site/dist`.
- [x] Configure `site/vite.config.ts` manual chunks or lazy route/demo splitting to eliminate the >500 kB main bundle chunk warning.
- [x] Run `npm run audit` (`scripts/audit-links.mjs`) and update `scripts/link-allowlist.txt` or fix any broken external links in catalog entries and docs.

## Phase 4: Catalog Enrichment and Reference Experiments

- [x] Refresh pinned upstream commits and component indexes in `sources/` (`shadcn-ui`, `magic-ui`, `react-bits`) via `npm run upstream` and `npm run check`.
- [x] Audit `references/` and `library/` `prompt.md` files to verify every entry names entry-specific pitfalls and follows `AGENTS.md` prompt rules.
- [x] Experiment with and add one new original `library/` pattern (with `entry.md`, `prompt.md`, and live demo wrapper in `site/src/demos/`) or improve an existing demo's reduced-motion and mobile (390px) behavior.

## Phase 5: Continuous Review, Cleanup, and Documentation Sync

- [x] Replace the em dash in `bin/ui-vault.mjs` (`USAGE`) with a hyphen or colon and verify CLI help output and tests pass.
- [x] Audit `README.md`, `docs/delivery.md`, `docs/site-architecture.md`, and `docs/site-policies.md` against actual scripts, routes, and demo counts (18 live demos).
- [x] Audit `.github/workflows/check.yml` and `.github/workflows/deploy.yml` action versions, permissions, and trigger paths.

## Phase 6: Maintenance

- [x] Update `site/` semver-compatible dependencies (`@tailwindcss/vite`, `@types/react`, `gsap`, `lucide-react`, `motion`, `tailwind-merge`, `tailwindcss`, `vite`) in `site/package-lock.json` and evaluate major upgrades (`vite` 8, `motion` 15, `typescript` 7), verifying `npm --prefix site run build` and `npm test`.
- [x] Add `node --test` unit tests in `site/scripts/test/` for `site/scripts/sync-data.mjs` and `site/scripts/copy-routes.mjs` covering catalog, prompt, and license syncing plus route HTML generation.
- [x] Add `node --test` unit tests in `scripts/test/` for `scripts/audit-links.mjs` covering URL extraction, `scripts/link-allowlist.txt` filtering, and inconclusive HTTP status handling.
- [x] Extend `usePrefersReducedMotion` and 390px mobile layout support to remaining animated `site/src/demos/` wrappers (starting with `MarqueeDemo.tsx`, `ShinyTextDemo.tsx`, `PortalCarouselDemo.tsx`, and `SpotlightGlowCardDemo.tsx`) with source-level regression tests in `site/scripts/test/`.
- [x] Run `npm run audit` and a repo-wide Law 2 dash check (no em or en dashes), and sync `README.md` and `docs/delivery.md` with any updated test or dependency details.

## Phase 7: Major Upgrade Readiness, Demo Coverage, and Build Test Hardening

- [x] Update `site/tsconfig.json` to remove `baseUrl` and convert `paths` entries (`@/*`, `@vault/*`) to relative paths for TypeScript 7 compatibility, verify `npm --prefix site run build`, and evaluate upgrading `typescript` from 5.9.3.
- [x] Prototype and benchmark `vite` 8 (`rolldownOptions.output.codeSplitting`) in `site/vite.config.ts` so `three` and `three-core` stay under the 500 kB chunk warning threshold, either completing the upgrade or documenting the blocker in `docs/delivery.md`.
- [x] Add direct `node --test` unit tests in `scripts/test/` for `scripts/build-catalog.mjs`, `scripts/build-worker-data.mjs`, and `scripts/build-upstream.mjs` covering output structure, deterministic dates, and upstream index parsing.
- [x] Extend `usePrefersReducedMotion` and 390px mobile layout support to the remaining non-WebGL animated `site/src/demos/` wrappers (`AnimatedHeroDemo.tsx`, `ButtonDemo.tsx`, `DepthZoomParallaxDemo.tsx`, `EditorialImageAccordionDemo.tsx`, `GlassFolderCardsDemo.tsx`, `MascotPortfolioDemo.tsx`) with regression tests in `site/scripts/test/demo-reduced-motion-mobile.test.mjs`.
- [x] Extend `usePrefersReducedMotion` and 390px mobile layout support to the remaining WebGL and 3D `site/src/demos/` wrappers (`InteractiveRobotCardDemo.tsx`, `LiquidSculptureDemo.tsx`, `NebulaDemo.tsx`, `OrbitSceneCardDemo.tsx`, `RocketFieldHeroDemo.tsx`, `StationMachineDemo.tsx`) with regression tests in `site/scripts/test/demo-reduced-motion-mobile.test.mjs`.
- [x] Review Phase 7 results, run `npm run audit` and a repo-wide Law 2 dash check (no em or en dashes), and sync `README.md`, `docs/delivery.md`, and `docs/site-architecture.md` with updated tool versions, test suites, and demo coverage.

## Phase 8: Maintenance

- [ ] Update `site/` dependencies (`lucide-react`, `motion`, `react`, `react-dom`, `tw-animate-css`, and semver-compatible devDependencies in `site/package-lock.json`), verifying `npm --prefix site run build` and `npm test`.
- [ ] Add `node --test` unit tests in `site/scripts/test/` for `site/src/lib/router.tsx` and `site/src/lib/page-meta.ts` covering `ROUTES`, `route()` base-path formatting, legacy `/#demo-*` redirect resolution, and metadata completeness.
- [ ] Add `node --test` unit tests in `worker/test/index.test.mjs` covering the in-memory IP rate limiter (120 requests per 60s window, 429 response, and 5000-entry cleanup) and cache headers.
- [ ] Refresh pinned upstream commits and component indexes in `sources/` (`shadcn-ui`, `magic-ui`, `react-bits`) via `npm run upstream` and `npm run check`, regenerating `catalog.json` and `worker/src/data.json`.
- [ ] Run `npm run audit`, verify a repo-wide Law 2 dash check (no em or en dashes outside the three vendored `references/` files), and sync `README.md` and `docs/delivery.md` with updated dependency versions, test counts, and upstream counts.
