import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { EXPECTED_ROUTES, verifyDist } from "../verify-dist.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const scriptPath = join(here, "..", "verify-dist.mjs");

function createValidDist(root) {
  mkdirSync(root, { recursive: true });
  writeFileSync(join(root, "index.html"), "<!doctype html><html></html>\n");
  writeFileSync(join(root, "404.html"), "<!doctype html><html></html>\n");
  writeFileSync(join(root, "catalog.json"), JSON.stringify({ entries: [] }));

  for (const route of EXPECTED_ROUTES) {
    mkdirSync(join(root, route), { recursive: true });
    writeFileSync(join(root, route, "index.html"), "<!doctype html><html></html>\n");
  }

  mkdirSync(join(root, "prompts"), { recursive: true });
  writeFileSync(join(root, "prompts", "button.md"), "# Button\n");

  mkdirSync(join(root, "licenses"), { recursive: true });
  writeFileSync(join(root, "licenses", "magic-ui.txt"), "MIT\n");
}

function withTempDist(fn) {
  const dir = mkdtempSync(join(tmpdir(), "ui-vault-verify-dist-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("verifyDist succeeds when all routes, files, and asset directories exist", () => {
  withTempDist((dir) => {
    createValidDist(dir);
    const result = verifyDist(dir);
    assert.equal(result.ok, true);
    assert.deepEqual(result.missing, []);
    assert.equal(result.counts.prompts, 1);
    assert.equal(result.counts.licenses, 1);
  });
});

test("verifyDist fails when dist directory does not exist", () => {
  withTempDist((dir) => {
    const missingDir = join(dir, "nonexistent-dist");
    const result = verifyDist(missingDir);
    assert.equal(result.ok, false);
    assert.equal(result.missing.length, 1);
    assert.match(result.missing[0], /dist directory/);
  });
});

test("verifyDist reports missing route entry points", () => {
  withTempDist((dir) => {
    createValidDist(dir);
    rmSync(join(dir, "demos", "index.html"));
    rmSync(join(dir, "takedown"), { recursive: true, force: true });

    const result = verifyDist(dir);
    assert.equal(result.ok, false);
    assert.ok(result.missing.includes("demos/index.html"));
    assert.ok(result.missing.includes("takedown/index.html"));
  });
});

test("verifyDist reports missing 404.html and catalog.json", () => {
  withTempDist((dir) => {
    createValidDist(dir);
    rmSync(join(dir, "404.html"));
    rmSync(join(dir, "catalog.json"));

    const result = verifyDist(dir);
    assert.equal(result.ok, false);
    assert.ok(result.missing.includes("404.html"));
    assert.ok(result.missing.includes("catalog.json"));
  });
});

test("verifyDist reports missing or empty prompts/ and licenses/ directories", () => {
  withTempDist((dir) => {
    createValidDist(dir);
    rmSync(join(dir, "prompts", "button.md"));
    rmSync(join(dir, "licenses"), { recursive: true, force: true });

    const result = verifyDist(dir);
    assert.equal(result.ok, false);
    assert.ok(result.missing.includes("prompts/ (empty directory)"));
    assert.ok(result.missing.includes("licenses/"));
  });
});

test("verify-dist CLI exits 0 on valid dist and non-zero with error message on missing files", () => {
  withTempDist((dir) => {
    createValidDist(dir);

    const passRun = spawnSync(process.execPath, [scriptPath, dir], { encoding: "utf8" });
    assert.equal(passRun.status, 0, passRun.stderr);
    assert.match(passRun.stdout, /Verified/);

    rmSync(join(dir, "privacy", "index.html"));
    const failRun = spawnSync(process.execPath, [scriptPath, dir], { encoding: "utf8" });
    assert.notEqual(failRun.status, 0);
    assert.match(failRun.stderr, /Site dist verification failed/);
    assert.match(failRun.stderr, /privacy\/index\.html/);
  });
});
