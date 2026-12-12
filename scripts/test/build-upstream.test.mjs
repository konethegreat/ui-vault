import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { LIBRARIES, buildUpstream, readList } from "../build-upstream.mjs";

function withTempDir(fn) {
  const root = mkdtempSync(join(tmpdir(), "ui-vault-build-upstream-"));
  try {
    return fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("LIBRARIES defines expected upstream sources and link builders", () => {
  assert.deepEqual(
    LIBRARIES.map((lib) => lib.id),
    ["shadcn-ui", "magic-ui", "react-bits"]
  );
  const shadcn = LIBRARIES[0];
  assert.equal(shadcn.docLink("button"), "https://ui.shadcn.com/docs/components/button");
  assert.equal(shadcn.installFor("button"), "npx shadcn@latest add button");

  const magic = LIBRARIES[1];
  assert.equal(magic.docLink("marquee"), "https://magicui.design/docs/components/marquee");
  assert.equal(magic.installFor("marquee"), "npx shadcn@latest add @magicui/marquee");

  const rb = LIBRARIES[2];
  assert.equal(rb.installFor("Aurora"), "npx shadcn@latest add @react-bits/Aurora-TS-TW");
  assert.ok(rb.docLink("Aurora", "Backgrounds").endsWith("/src/ts-tailwind/Backgrounds"));
});

test("readList normalizes CRLF, trims lines, and drops empty entries", () => {
  withTempDir((dir) => {
    writeFileSync(join(dir, "items.txt"), "  zebra  \r\n\r\n  alpha\n   \nmiddle  ", "utf8");
    writeFileSync(join(dir, "empty.txt"), "   \r\n\n  ", "utf8");

    assert.deepEqual(readList("items.txt", dir), ["zebra", "alpha", "middle"]);
    assert.deepEqual(readList("empty.txt", dir), []);
  });
});

test("buildUpstream writes sorted components.json and components.md with LF endings", () => {
  withTempDir((root) => {
    const upstreamDir = join(root, "_private", "upstream");
    mkdirSync(upstreamDir, { recursive: true });
    writeFileSync(join(upstreamDir, "ui.txt"), "card\r\nbutton\n\naccordion\r\n", "utf8");
    writeFileSync(join(upstreamDir, "empty.txt"), "\n", "utf8");

    const libraries = [
      {
        id: "sample-lib",
        library: "Sample Lib",
        repo: "https://github.com/example/sample",
        source_url: "https://example.com/sample",
        commit: "1234567890abcdef",
        license: "MIT",
        install: "npx sample add <name>",
        docLink: (name, category) => `https://example.com/docs/${category}/${name}`,
        installFor: (name) => `npx sample add ${name}`,
        categories: [
          { name: "ui", file: "ui.txt" },
          { name: "empty", file: "empty.txt" },
        ],
      },
    ];

    const result = buildUpstream({ root, upstreamDir, libraries, quiet: true });
    assert.equal(result.libraries.length, 1);
    assert.equal(result.libraries[0].total, 3);

    const jsonRaw = readFileSync(join(root, "sources", "sample-lib", "components.json"), "utf8");
    assert.ok(!jsonRaw.includes("\r\n"));
    const json = JSON.parse(jsonRaw);
    assert.equal(json.library, "Sample Lib");
    assert.equal(json.commit, "1234567890abcdef");
    assert.deepEqual(json.categories, {
      ui: ["accordion", "button", "card"],
      empty: [],
    });

    const mdRaw = readFileSync(join(root, "sources", "sample-lib", "components.md"), "utf8");
    assert.ok(!mdRaw.includes("\r\n"));
    assert.ok(mdRaw.includes("# Sample Lib component index"));
    assert.ok(mdRaw.includes("3 components, pinned to commit [`1234567`](https://github.com/example/sample/tree/1234567890abcdef)."));
    assert.ok(mdRaw.includes("| accordion | ui | `npx sample add accordion` | [link](https://example.com/docs/ui/accordion) |"));
  });
});

test("buildUpstream throws when an upstream list file is missing", () => {
  withTempDir((root) => {
    const upstreamDir = join(root, "_private", "upstream");
    mkdirSync(upstreamDir, { recursive: true });
    assert.throws(() =>
      buildUpstream({
        root,
        upstreamDir,
        quiet: true,
        libraries: [
          {
            id: "missing-lib",
            library: "Missing Lib",
            repo: "https://github.com/example/missing",
            source_url: "https://example.com/missing",
            commit: "abcdef0",
            license: "MIT",
            install: "npx missing add <name>",
            docLink: (name) => `https://example.com/${name}`,
            installFor: (name) => `npx missing add ${name}`,
            categories: [{ name: "ui", file: "does-not-exist.txt" }],
          },
        ],
      })
    );
  });
});
