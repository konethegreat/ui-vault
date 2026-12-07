import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { LICENSE_FILES, VENDOR_FILES, syncData } from "../sync-data.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const scriptPath = join(here, "..", "sync-data.mjs");

async function withTempWorkspace(fn) {
  const dir = mkdtempSync(join(tmpdir(), "ui-vault-sync-data-"));
  try {
    return await fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function createRepoFixture(rootDir, entries) {
  mkdirSync(rootDir, { recursive: true });
  const catalog = {
    version: 1,
    generated: "2026-12-07",
    entries,
  };
  writeFileSync(join(rootDir, "catalog.json"), JSON.stringify(catalog, null, 2));

  for (const entry of entries) {
    const promptPath = join(rootDir, entry.prompt);
    mkdirSync(dirname(promptPath), { recursive: true });
    writeFileSync(promptPath, `# ${entry.id}\n\nPrompt fixture for ${entry.id}.\n`);
  }

  for (const [from, toName] of LICENSE_FILES) {
    const licensePath = join(rootDir, from);
    mkdirSync(dirname(licensePath), { recursive: true });
    writeFileSync(licensePath, `License notice for ${toName}\n`);
  }

  for (const [from, name] of VENDOR_FILES) {
    const vendorPath = join(rootDir, from);
    mkdirSync(dirname(vendorPath), { recursive: true });
    writeFileSync(vendorPath, `// Fixture source for ${name}\n`);
  }

  return catalog;
}

test("syncData copies catalog.json, entry prompts, license notices, and vendor sources", async () => {
  await withTempWorkspace(async (dir) => {
    const rootDir = join(dir, "repo");
    const siteDir = join(dir, "site");
    const entries = [
      { id: "alpha-button", prompt: "library/alpha-button/prompt.md" },
      { id: "beta-marquee", prompt: "references/beta-marquee/prompt.md" },
    ];
    const catalog = createRepoFixture(rootDir, entries);

    const result = await syncData({ rootDir, siteDir });
    assert.equal(result.entryCount, 2);
    assert.equal(result.licenseCount, LICENSE_FILES.length);
    assert.equal(result.vendorCount, VENDOR_FILES.length);

    const syncedCatalog = JSON.parse(readFileSync(join(siteDir, "public", "catalog.json"), "utf8"));
    assert.deepEqual(syncedCatalog, catalog);

    for (const entry of entries) {
      const promptText = readFileSync(join(siteDir, "public", "prompts", `${entry.id}.md`), "utf8");
      assert.match(promptText, new RegExp(`# ${entry.id}`));
    }

    for (const [, toName] of LICENSE_FILES) {
      const licenseText = readFileSync(join(siteDir, "public", "licenses", toName), "utf8");
      assert.equal(licenseText, `License notice for ${toName}\n`);
    }

    for (const [, name] of VENDOR_FILES) {
      const vendorText = readFileSync(join(siteDir, "src", "vendor", name), "utf8");
      assert.equal(vendorText, `// Fixture source for ${name}\n`);
    }
  });
});

test("syncData rejects when catalog.json or an entry prompt is missing", async () => {
  await withTempWorkspace(async (dir) => {
    const missingRoot = join(dir, "missing-repo");
    const siteDir = join(dir, "site");
    mkdirSync(missingRoot, { recursive: true });

    await assert.rejects(() => syncData({ rootDir: missingRoot, siteDir }), /ENOENT/);

    const brokenRoot = join(dir, "broken-repo");
    createRepoFixture(brokenRoot, [{ id: "broken-entry", prompt: "library/broken-entry/prompt.md" }]);
    rmSync(join(brokenRoot, "library", "broken-entry", "prompt.md"));

    await assert.rejects(() => syncData({ rootDir: brokenRoot, siteDir }), /ENOENT/);
  });
});

test("sync-data CLI syncs fixture directories and prints summary counts", async () => {
  await withTempWorkspace((dir) => {
    const rootDir = join(dir, "repo");
    const siteDir = join(dir, "site");
    createRepoFixture(rootDir, [{ id: "cli-entry", prompt: "library/cli-entry/prompt.md" }]);

    const run = spawnSync(process.execPath, [scriptPath, rootDir, siteDir], { encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    assert.match(
      run.stdout,
      new RegExp(
        `Synced catalog, 1 prompts, ${VENDOR_FILES.length} component sources and ${LICENSE_FILES.length} license notices into the site`
      )
    );
    assert.equal(
      readFileSync(join(siteDir, "public", "prompts", "cli-entry.md"), "utf8"),
      "# cli-entry\n\nPrompt fixture for cli-entry.\n"
    );
  });
});
