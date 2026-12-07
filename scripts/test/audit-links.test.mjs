import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  applyAllowlist,
  auditLinks,
  check,
  classify,
  collectFromCatalog,
  collectFromFiles,
  readAllowlist,
  shouldSkip,
  summarizeResults,
  trimUrl,
} from "../audit-links.mjs";

function withTempDir(fn) {
  const root = mkdtempSync(join(tmpdir(), "ui-vault-audit-links-"));
  try {
    return fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

async function withTempDirAsync(fn) {
  const root = mkdtempSync(join(tmpdir(), "ui-vault-audit-links-"));
  try {
    return await fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("trimUrl strips trailing punctuation and markdown formatting", () => {
  assert.equal(trimUrl("https://example.com/docs.,;:!?"), "https://example.com/docs");
  assert.equal(trimUrl("https://example.com/path`*_"), "https://example.com/path");
  assert.equal(trimUrl("https://example.com/clean"), "https://example.com/clean");
});

test("collectFromCatalog extracts and trims entry and upstream URLs", () => {
  withTempDir((root) => {
    const catalogPath = join(root, "catalog.json");
    writeFileSync(
      catalogPath,
      JSON.stringify({
        entries: [
          {
            source_url: "https://example.com/source.",
            license_url: "https://example.com/license)",
            demo_url: "https://example.com/demo",
            prompt_url: "https://example.com/prompt;",
          },
        ],
        upstream: [
          {
            source_url: "https://example.com/upstream",
            repo: "https://github.com/example/repo,",
          },
        ],
      }),
      "utf8"
    );

    const urls = new Set();
    collectFromCatalog(urls, catalogPath);

    assert.deepEqual([...urls].sort(), [
      "https://example.com/demo",
      "https://example.com/license)",
      "https://example.com/prompt",
      "https://example.com/source",
      "https://example.com/upstream",
      "https://github.com/example/repo",
    ]);
  });
});

test("collectFromFiles extracts URLs from text files and site/src while skipping vendor/dist/node_modules", () => {
  withTempDir((root) => {
    writeFileSync(
      join(root, "README.md"),
      "See [docs](https://example.com/readme-link) and https://example.com/inline.",
      "utf8"
    );
    const srcDir = join(root, "site", "src");
    mkdirSync(join(srcDir, "pages"), { recursive: true });
    mkdirSync(join(srcDir, "vendor"), { recursive: true });
    mkdirSync(join(srcDir, "dist"), { recursive: true });
    mkdirSync(join(srcDir, "node_modules"), { recursive: true });

    writeFileSync(
      join(srcDir, "pages", "Home.tsx"),
      'const href = "https://example.com/tsx-link";',
      "utf8"
    );
    writeFileSync(
      join(srcDir, "pages", "notes.txt"),
      "ignored non-ts file https://example.com/ignored-txt",
      "utf8"
    );
    writeFileSync(
      join(srcDir, "vendor", "Comp.tsx"),
      'const v = "https://example.com/vendor-skip";',
      "utf8"
    );
    writeFileSync(
      join(srcDir, "dist", "bundle.ts"),
      'const d = "https://example.com/dist-skip";',
      "utf8"
    );
    writeFileSync(
      join(srcDir, "node_modules", "dep.ts"),
      'const m = "https://example.com/nm-skip";',
      "utf8"
    );

    const urls = new Set();
    collectFromFiles(urls, {
      rootDir: root,
      textFiles: ["README.md", "MISSING.md"],
      sourceDir: srcDir,
    });

    assert.deepEqual([...urls].sort(), [
      "https://example.com/inline",
      "https://example.com/readme-link",
      "https://example.com/tsx-link",
    ]);
  });
});

test("shouldSkip filters local, non-http, schema.org, and malformed URLs", () => {
  assert.equal(shouldSkip("mailto:test@example.com"), true);
  assert.equal(shouldSkip("http://localhost:8787/api"), true);
  assert.equal(shouldSkip("https://127.0.0.1:3000"), true);
  assert.equal(shouldSkip("https://schema.org/SoftwareSourceCode"), true);
  assert.equal(shouldSkip("not-a-valid-url"), true);
  assert.equal(shouldSkip("https://example.com/valid"), false);
});

test("readAllowlist parses comments, blank lines, reasons, and repo allowlist file", () => {
  withTempDir((root) => {
    const allowlistPath = join(root, "link-allowlist.txt");
    writeFileSync(
      allowlistPath,
      [
        "# Comment line",
        "",
        "   # Indented comment",
        "https://example.com/blocked  bot protection returns 404",
        "https://example.com/bare",
      ].join("\n"),
      "utf8"
    );

    const allowed = readAllowlist(allowlistPath);
    assert.equal(allowed.size, 2);
    assert.equal(allowed.get("https://example.com/blocked"), "bot protection returns 404");
    assert.equal(allowed.get("https://example.com/bare"), "no reason given");
  });

  const repoAllowlist = readAllowlist();
  assert.ok(repoAllowlist instanceof Map);
  const missing = readAllowlist(join(tmpdir(), "does-not-exist-allowlist-12345.txt"));
  assert.equal(missing.size, 0);
});

test("applyAllowlist and summarizeResults only allowlist broken verdicts", () => {
  const allowlist = new Map([
    ["https://example.com/404-allowed", "known bot 404"],
    ["https://example.com/403-inconclusive", "should not change inconclusive"],
  ]);
  const results = [
    { url: "https://example.com/ok", status: 200, verdict: "ok" },
    { url: "https://example.com/404-allowed", status: 404, verdict: "broken" },
    { url: "https://example.com/410-broken", status: 410, verdict: "broken" },
    { url: "https://example.com/403-inconclusive", status: 403, verdict: "inconclusive" },
  ];

  applyAllowlist(results, allowlist);
  assert.equal(results[1].allowlisted, true);
  assert.equal(results[1].note, "known bot 404");
  assert.equal(results[3].allowlisted, undefined);

  const { counts, failed } = summarizeResults(results);
  assert.deepEqual(counts, {
    ok: 1,
    allowed: 1,
    broken: 1,
    inconclusive: 1,
  });
  assert.deepEqual(
    failed.map((r) => r.url),
    ["https://example.com/410-broken"]
  );
});

test("classify and check handle inconclusive HTTP statuses, GET fallback, and errors", async () => {
  assert.equal(classify(200), "ok");
  assert.equal(classify(302), "redirect");
  assert.equal(classify(404), "broken");
  assert.equal(classify(410), "broken");
  assert.equal(classify(403), "inconclusive");
  assert.equal(classify(405), "inconclusive");
  assert.equal(classify(429), "inconclusive");
  assert.equal(classify(999), "inconclusive");

  const methodsSeen = [];
  const head405ThenGet200 = async (_url, opts) => {
    methodsSeen.push(opts.method);
    return { status: opts.method === "HEAD" ? 405 : 200 };
  };
  assert.deepEqual(await check("https://example.com/mcp", head405ThenGet200), {
    url: "https://example.com/mcp",
    status: 200,
    verdict: "ok",
  });
  assert.deepEqual(methodsSeen, ["HEAD", "GET"]);

  const always999 = async () => ({ status: 999 });
  assert.deepEqual(await check("https://example.com/linkedin", always999), {
    url: "https://example.com/linkedin",
    status: 999,
    verdict: "inconclusive",
  });

  const always403 = async () => ({ status: 403 });
  assert.deepEqual(await check("https://example.com/shadertoy", always403), {
    url: "https://example.com/shadertoy",
    status: 403,
    verdict: "inconclusive",
  });

  const timeoutFetch = async () => {
    const err = new Error("timed out");
    err.name = "TimeoutError";
    throw err;
  };
  assert.deepEqual(await check("https://example.com/slow", timeoutFetch), {
    url: "https://example.com/slow",
    status: 0,
    verdict: "inconclusive",
    note: "timeout",
  });

  const networkFetch = async () => {
    throw new Error("ECONNRESET");
  };
  assert.deepEqual(await check("https://example.com/down", networkFetch), {
    url: "https://example.com/down",
    status: 0,
    verdict: "inconclusive",
    note: "network error",
  });
});

test("auditLinks exits 0 when only inconclusive or allowlisted URLs occur and 1 on unallowlisted 404", async () => {
  await withTempDirAsync(async (root) => {
    const catalogPath = join(root, "catalog.json");
    const allowlistPath = join(root, "link-allowlist.txt");
    writeFileSync(
      catalogPath,
      JSON.stringify({
        entries: [
          { source_url: "https://example.com/ok" },
          { source_url: "https://example.com/bot-403" },
          { source_url: "https://example.com/allowed-404" },
        ],
        upstream: [],
      }),
      "utf8"
    );
    writeFileSync(join(root, "README.md"), "http://localhost:3000 https://example.com/post-only-405", "utf8");
    writeFileSync(allowlistPath, "https://example.com/allowed-404 bot blocks HEAD and GET\n", "utf8");

    const statusMap = new Map([
      ["https://example.com/ok", 200],
      ["https://example.com/bot-403", 403],
      ["https://example.com/allowed-404", 404],
      ["https://example.com/post-only-405", 405],
    ]);
    const mockFetch = async (url) => ({ status: statusMap.get(url) ?? 500 });

    const passing = await auditLinks({
      rootDir: root,
      catalogPath,
      allowlistPath,
      textFiles: ["README.md"],
      sourceDir: join(root, "site", "src"),
      fetchImpl: mockFetch,
      quiet: true,
    });
    assert.equal(passing.exitCode, 0);
    assert.equal(passing.failed.length, 0);
    assert.deepEqual(passing.counts, { ok: 1, inconclusive: 2, allowed: 1 });

    writeFileSync(
      catalogPath,
      JSON.stringify({ entries: [{ source_url: "https://example.com/real-404" }], upstream: [] }),
      "utf8"
    );
    const failing = await auditLinks({
      rootDir: root,
      catalogPath,
      allowlistPath,
      textFiles: [],
      sourceDir: join(root, "site", "src"),
      fetchImpl: async () => ({ status: 404 }),
      quiet: true,
    });
    assert.equal(failing.exitCode, 1);
    assert.equal(failing.failed.length, 1);
  });
});
