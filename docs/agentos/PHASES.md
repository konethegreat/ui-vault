# Working Phases

Ordered phases for maintaining and improving `ui-vault`. Work through tasks in `docs/agentos/TASKS.md` in order, one small reviewed pull request per task.

## Phase 1: Stabilize CI and Deterministic Catalog Builds

Fix the date-stamp CI failure in `.github/workflows/check.yml` where `npm run check` dirtying `catalog.json`, `index.md`, `THIRD_PARTY.md`, `gallery.html`, and `worker/src/data.json` with today's UTC date causes `git diff --exit-code` to fail on any day after the last build commit.

Done when: `npm run check` is idempotent across calendar days when entry content has not changed, and `.github/workflows/check.yml` passes on `main`.

## Phase 2: Add Unit Tests for Scripts, CLI, and Worker HTTP API

Close the test coverage gaps across `scripts/` (`validate.mjs`, `lib.mjs`, `build-catalog.mjs`), `bin/ui-vault.mjs`, and `worker/src/` (`search.js`, `index.js`) using `node --test`, and wire the new test suites into `.github/workflows/check.yml`.

Done when: Core validator, catalog builder, CLI, search, and Worker HTTP route behaviors are covered by automated `node --test` suites that run and pass in CI.

## Phase 3: Site Verification, Bundle Optimization, and Link Hygiene

Add automated route and build output verification for `site/`, address the Vite chunk-size warning on the main bundle, and verify external links and policy page consistency.

Done when: `site/` build output and generated static routes are verified by an automated script, bundle chunking is improved, and `npm run audit` passes.

## Phase 4: Catalog Enrichment and Reference Experiments

Refresh pinned upstream component indexes in `sources/`, audit existing `prompt.md` and `entry.md` files for entry-specific pitfalls and accurate metadata, and experiment with new provenance-first patterns or demos under `AGENTS.md` rights rules.

Done when: Upstream source indexes are refreshed to current commits, all existing entries pass a quality audit, and any new pattern or demo ships with verified attribution and passing checks.

## Phase 5: Continuous Review, Cleanup, and Documentation Sync

Keep `README.md`, `docs/`, CLI help text, and GitHub Actions workflows accurate, clean up any Law 2 violations (such as em dashes in existing CLI output), and audit workflow action pins.

Done when: Documentation matches all scripts and routes, Law 2 text checks pass on maintained files, and CI workflows are audited.

## Phase 6: Maintenance

Keep `site/` dependencies current, close remaining unit test gaps in `scripts/` and `site/scripts/`, extend `prefers-reduced-motion` and 390px mobile support across the remaining live demos, and keep docs and Law 2 hygiene in sync.

Done when: `site/` dependencies are updated with passing builds, `site/scripts/` (`sync-data.mjs`, `copy-routes.mjs`) and `scripts/audit-links.mjs` have `node --test` coverage, remaining animated demos respect `prefers-reduced-motion`, and docs match all scripts and checks.

## Phase 7: Major Upgrade Readiness, Demo Coverage, and Build Test Hardening

Prepare `site/` for the major upgrades deferred in Phase 6 (`typescript` 7.0.2 and `vite` 8.4.1 with Rolldown code splitting), extend `prefers-reduced-motion` and 390px mobile layout coverage to the remaining 12 live demos in `site/src/demos/`, and add direct unit tests for the remaining build scripts in `scripts/`.

Done when: `site/tsconfig.json` is compatible with TypeScript 7, the Vite 8 Rolldown chunk-splitting path is tested and documented (or upgraded with all chunks under 500 kB), all 18 live demos respect `prefers-reduced-motion` with 390px regression tests, and `build-catalog.mjs`, `build-worker-data.mjs`, and `build-upstream.mjs` have direct `node --test` coverage.

## Phase 8: Maintenance

Keep `site/` dependencies current, close remaining unit test gaps in `site/src/lib/` and `worker/src/index.js`, refresh pinned upstream indexes in `sources/`, and keep link hygiene, Law 2 dash checks, and docs in sync.

Done when: `site/` dependencies are updated with passing builds, `site/src/lib/router.tsx` and `worker/src/index.js` rate limiting have `node --test` coverage, `sources/` upstream indexes are refreshed, and `npm run audit`, Law 2 checks, and docs match the repository state.
