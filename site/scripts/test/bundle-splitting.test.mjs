import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const siteRoot = join(here, "..", "..");

test("site/vite.config.ts configures rolldownOptions codeSplitting for large vendor dependencies", () => {
  const config = readFileSync(join(siteRoot, "vite.config.ts"), "utf8");
  assert.match(config, /rolldownOptions/);
  assert.match(config, /codeSplitting/);
  assert.match(config, /groups\s*:/);
  assert.match(config, /includeDependenciesRecursively\s*:\s*false/);
  for (const chunkName of [
    "three-core",
    "three",
    "vendor-react",
    "vendor-motion",
    "vendor-gsap",
    "vendor-icons",
  ]) {
    assert.ok(
      config.includes(`"${chunkName}"`),
      `Expected codeSplitting groups to define ${chunkName}`
    );
  }
});

test("site/src/App.tsx lazy-loads inner route pages inside React.Suspense", () => {
  const app = readFileSync(join(siteRoot, "src", "App.tsx"), "utf8");
  const lazyPages = [
    "DemosPage",
    "CatalogPage",
    "UsePage",
    "RightsPage",
    "PrivacyPage",
    "TakedownPage",
    "NotFoundPage",
  ];

  for (const page of lazyPages) {
    assert.match(
      app,
      new RegExp(`const\\s+${page}\\s*=\\s*React\\.lazy\\(`),
      `Expected ${page} to use React.lazy`
    );
  }

  assert.match(app, /<React\.Suspense\b/);
});
