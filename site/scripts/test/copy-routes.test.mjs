import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { ROUTES, copyRoutes } from "../copy-routes.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const scriptPath = join(here, "..", "copy-routes.mjs");

async function withTempDist(fn) {
  const dir = mkdtempSync(join(tmpdir(), "ui-vault-copy-routes-"));
  try {
    return await fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("copyRoutes generates index.html for every static route and 404.html", async () => {
  await withTempDist(async (distDir) => {
    const html = "<!doctype html><html><head><title>UI Vault</title></head><body><div id='root'></div></body></html>\n";
    writeFileSync(join(distDir, "index.html"), html);

    const result = await copyRoutes(distDir);
    assert.equal(result.routeCount, ROUTES.length);
    assert.deepEqual(result.routes, ROUTES);

    for (const route of ROUTES) {
      const routeHtml = readFileSync(join(distDir, route, "index.html"), "utf8");
      assert.equal(routeHtml, html);
    }

    assert.equal(readFileSync(join(distDir, "404.html"), "utf8"), html);
  });
});

test("copyRoutes overwrites stale route HTML and supports custom route lists", async () => {
  await withTempDist(async (distDir) => {
    const freshHtml = "<!doctype html><html><body>fresh</body></html>\n";
    writeFileSync(join(distDir, "index.html"), freshHtml);
    mkdirSync(join(distDir, "demos"), { recursive: true });
    writeFileSync(join(distDir, "demos", "index.html"), "stale");
    writeFileSync(join(distDir, "404.html"), "stale");

    const result = await copyRoutes(distDir, ["demos", "custom"]);
    assert.equal(result.routeCount, 2);
    assert.equal(readFileSync(join(distDir, "demos", "index.html"), "utf8"), freshHtml);
    assert.equal(readFileSync(join(distDir, "custom", "index.html"), "utf8"), freshHtml);
    assert.equal(readFileSync(join(distDir, "404.html"), "utf8"), freshHtml);
  });
});

test("copyRoutes rejects when dist/index.html is missing", async () => {
  await withTempDist(async (distDir) => {
    await assert.rejects(() => copyRoutes(distDir), /ENOENT/);
  });
});

test("copy-routes CLI writes all route entry points and fails when index.html is missing", async () => {
  await withTempDist((distDir) => {
    const failRun = spawnSync(process.execPath, [scriptPath, distDir], { encoding: "utf8" });
    assert.notEqual(failRun.status, 0);

    const html = "<!doctype html><html><body>cli</body></html>\n";
    writeFileSync(join(distDir, "index.html"), html);
    const passRun = spawnSync(process.execPath, [scriptPath, distDir], { encoding: "utf8" });
    assert.equal(passRun.status, 0, passRun.stderr);
    assert.match(passRun.stdout, new RegExp(`Wrote ${ROUTES.length} route entry points and 404\\.html`));
    for (const route of ROUTES) {
      assert.equal(readFileSync(join(distDir, route, "index.html"), "utf8"), html);
    }
    assert.equal(readFileSync(join(distDir, "404.html"), "utf8"), html);
  });
});
