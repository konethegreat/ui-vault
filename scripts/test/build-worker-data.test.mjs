import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { buildWorkerData } from "../build-worker-data.mjs";

function withTempDir(fn) {
  const root = mkdtempSync(join(tmpdir(), "ui-vault-build-worker-data-"));
  try {
    return fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function seedWorkerFixture(root) {
  mkdirSync(join(root, "worker", "src"), { recursive: true });
  mkdirSync(join(root, "library", "alpha"), { recursive: true });
  writeFileSync(
    join(root, "library", "alpha", "prompt.md"),
    "# Alpha\r\n\r\nUse carefully.\r\n",
    "utf8"
  );
  writeFileSync(
    join(root, "catalog.json"),
    JSON.stringify(
      {
        name: "ui-vault",
        generated: "2026-12-01",
        counts: { sources: 0, references: 0, patterns: 1, upstream_components: 0 },
        entries: [
          {
            id: "alpha",
            title: "Alpha",
            tier: "pattern",
            prompt: "library/alpha/prompt.md",
            prompt_url: "https://ui-vault-api.erictshivhinda.workers.dev/api/entries/alpha/prompt",
          },
        ],
        upstream: [],
      },
      null,
      2
    ) + "\n",
    "utf8"
  );
}

test("buildWorkerData strips prompt_url, normalizes prompt CRLF, and writes LF JSON", () => {
  withTempDir((root) => {
    seedWorkerFixture(root);
    const { data } = buildWorkerData(root, { today: "2026-12-10" });

    assert.equal(data.name, "ui-vault");
    assert.equal(data.owner, "Kone Tshivhinda");
    assert.equal(data.generated, "2026-12-10");
    assert.deepEqual(data.counts, { sources: 0, references: 0, patterns: 1, upstream_components: 0 });
    assert.equal(data.entries.length, 1);
    assert.equal("prompt_url" in data.entries[0], false);
    assert.equal(data.entries[0].prompt, "# Alpha\n\nUse carefully.\n");

    const raw = readFileSync(join(root, "worker", "src", "data.json"), "utf8");
    assert.ok(raw.endsWith("\n"));
    assert.ok(!raw.includes("\r\n"));
    assert.equal(raw.trim().includes("\n"), false);
  });
});

test("buildWorkerData preserves date when unchanged and updates on prompt edit or bad previous json", () => {
  withTempDir((root) => {
    seedWorkerFixture(root);
    const first = buildWorkerData(root, { today: "2026-12-10" });
    assert.equal(first.data.generated, "2026-12-10");

    const unchanged = buildWorkerData(root, { today: "2026-12-20" });
    assert.equal(unchanged.data.generated, "2026-12-10");

    writeFileSync(
      join(root, "library", "alpha", "prompt.md"),
      "# Alpha\n\nUpdated prompt text.\n",
      "utf8"
    );
    const promptChanged = buildWorkerData(root, { today: "2026-12-20" });
    assert.equal(promptChanged.data.generated, "2026-12-20");

    writeFileSync(join(root, "worker", "src", "data.json"), "{ broken json", "utf8");
    const recovered = buildWorkerData(root, { today: "2026-12-25" });
    assert.equal(recovered.data.generated, "2026-12-25");
  });
});

test("buildWorkerData throws when a referenced prompt file is missing", () => {
  withTempDir((root) => {
    mkdirSync(join(root, "worker", "src"), { recursive: true });
    writeFileSync(
      join(root, "catalog.json"),
      JSON.stringify({
        counts: { sources: 0, references: 0, patterns: 1, upstream_components: 0 },
        entries: [{ id: "missing", prompt: "library/missing/prompt.md" }],
        upstream: [],
      }),
      "utf8"
    );
    assert.throws(() => buildWorkerData(root, { today: "2026-12-10" }));
  });
});
