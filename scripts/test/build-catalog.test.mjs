import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { buildCatalog, demoCell, mdCell, toEntry } from "../build-catalog.mjs";

function withTempDir(fn) {
  const root = mkdtempSync(join(tmpdir(), "ui-vault-build-catalog-"));
  try {
    return fn(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function writeEntry(root, folder, id, frontmatterLines, body) {
  const dir = join(root, folder, id);
  mkdirSync(dir, { recursive: true });
  const text = ["---", ...frontmatterLines, "---", "", body, ""].join("\n");
  writeFileSync(join(dir, "entry.md"), text, "utf8");
}

function seedRepo(root) {
  writeEntry(
    root,
    "sources",
    "alpha-lib",
    [
      "id: alpha-lib",
      "title: Alpha Lib",
      "tier: source",
      "type: library",
      "status: usable",
      "stack: react, tailwind",
      "tags: ui, components",
      "license: MIT",
      "rights: permissive",
      "source_url: https://example.com/alpha",
      "source_author: Alpha Team",
      "retrieved: 2026-11-01",
    ],
    "Component library source."
  );
  writeFileSync(
    join(root, "sources", "alpha-lib", "components.json"),
    JSON.stringify(
      {
        library: "Alpha Lib",
        repo: "https://github.com/example/alpha",
        commit: "abc1234",
        source_url: "https://example.com/alpha",
        license: "MIT",
        install: "npx alpha add <name>",
        categories: {
          ui: ["button", "card"],
        },
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  writeEntry(
    root,
    "sources",
    "broken-lib",
    [
      "id: broken-lib",
      "title: Broken Lib",
      "tier: source",
      "type: library",
      "status: usable",
      "license: MIT",
      "rights: permissive",
      "source_author: Broken Team",
    ],
    "Source with malformed components.json."
  );
  writeFileSync(join(root, "sources", "broken-lib", "components.json"), "{ invalid json", "utf8");

  writeEntry(
    root,
    "references",
    "zeta-ref",
    [
      "id: zeta-ref",
      "title: Zeta Ref | Special",
      "tier: reference",
      "type: hero",
      "status: usable",
      "stack: react",
      "tags: hero, motion",
      "license: MIT",
      "rights: permissive",
      "license_url: https://example.com/mit",
      "source_url: https://example.com/zeta",
      "source_author: Zeta Author",
      "retrieved: 2026-11-02",
      "published_source: true",
      "demo: live",
      "demo_source: site/src/demos/ZetaDemo.tsx",
    ],
    "A <hero> reference with pipes | and tags."
  );

  writeEntry(
    root,
    "library",
    "beta-pattern",
    [
      "id: beta-pattern",
      "title: Beta Pattern",
      "tier: pattern",
      "type: card",
      "status: usable",
      "stack: react",
      "tags: card",
      "license: MIT",
      "rights: own",
      "demo: link",
      "demo_url: https://example.com/beta-demo",
    ],
    "Original pattern summary."
  );
}

test("demoCell formats live, link, and none demo entries", () => {
  assert.equal(
    demoCell({ id: "my-card", demo: "live" }),
    "[live](https://konethegreat.github.io/ui-vault/demos#demo-my-card)"
  );
  assert.equal(
    demoCell({ id: "my-card", demo: "link", demo_url: "https://example.com/demo" }),
    "[original](https://example.com/demo)"
  );
  assert.equal(demoCell({ id: "my-card", demo: "link", demo_url: "" }), "");
  assert.equal(demoCell({ id: "my-card", demo: "none" }), "");
});

test("mdCell escapes pipes, flattens newlines, and handles nullish values", () => {
  assert.equal(mdCell("a | b\nc"), "a \\| b c");
  assert.equal(mdCell(null), "");
  assert.equal(mdCell(undefined), "");
});

test("toEntry maps frontmatter fields and applies defaults", () => {
  const mapped = toEntry({
    folder: "references",
    data: {
      id: "sample",
      title: "Sample",
      tier: "reference",
      type: "card",
      status: "usable",
      stack: "react, css",
      tags: "one, two",
      license: "MIT",
      rights: "permissive",
      published_source: "true",
    },
    body: "# Heading\n\nFirst line\nsecond line.\n\nSecond paragraph.",
  });

  assert.equal(mapped.id, "sample");
  assert.deepEqual(mapped.stack, ["react", "css"]);
  assert.deepEqual(mapped.tags, ["one", "two"]);
  assert.equal(mapped.published_source, false);
  assert.equal(mapped.demo, "none");
  assert.equal(mapped.path, "references/sample/entry.md");
  assert.equal(mapped.prompt, "references/sample/prompt.md");
  assert.equal(
    mapped.prompt_url,
    "https://ui-vault-api.erictshivhinda.workers.dev/api/entries/sample/prompt"
  );
  assert.equal(mapped.summary, "First line second line.");
});

test("buildCatalog writes expected structure, skips malformed upstream json, and uses LF", () => {
  withTempDir((root) => {
    seedRepo(root);
    const result = buildCatalog(root, { today: "2026-12-10" });

    assert.equal(result.generated, "2026-12-10");
    assert.deepEqual(result.catalog.counts, {
      sources: 2,
      references: 1,
      patterns: 1,
      upstream_components: 2,
    });
    assert.deepEqual(
      result.catalog.entries.map((entry) => entry.id),
      ["alpha-lib", "broken-lib", "zeta-ref", "beta-pattern"]
    );
    assert.equal(result.catalog.upstream.length, 1);
    assert.equal(result.catalog.upstream[0].id, "alpha-lib");
    assert.deepEqual(result.catalog.upstream[0].components, [
      { name: "button", category: "ui" },
      { name: "card", category: "ui" },
    ]);

    for (const file of ["catalog.json", "index.md", "THIRD_PARTY.md", "gallery.html"]) {
      const raw = readFileSync(join(root, file), "utf8");
      assert.ok(!raw.includes("\r\n"), `${file} should use LF line endings`);
    }

    const indexMd = readFileSync(join(root, "index.md"), "utf8");
    assert.ok(indexMd.includes("Generated 2026-12-10."));
    assert.ok(indexMd.includes("[2](sources/alpha-lib/components.md)"));
    assert.ok(indexMd.includes("Zeta Ref \\| Special"));
    assert.ok(indexMd.includes("[original](https://example.com/beta-demo)"));

    const thirdPartyMd = readFileSync(join(root, "THIRD_PARTY.md"), "utf8");
    assert.ok(thirdPartyMd.includes("Generated 2026-12-10."));
    assert.ok(thirdPartyMd.includes("[MIT](https://example.com/mit)"));
    assert.ok(thirdPartyMd.includes("| yes |"));

    const galleryHtml = readFileSync(join(root, "gallery.html"), "utf8");
    assert.ok(galleryHtml.includes("generated 2026-12-10"));
    assert.ok(galleryHtml.includes("&lt;hero&gt;"));
    assert.ok(galleryHtml.includes("Kone"));
  });
});

test("buildCatalog keeps generated date when content is unchanged and updates on edit", () => {
  withTempDir((root) => {
    seedRepo(root);
    const first = buildCatalog(root, { today: "2026-12-10" });
    assert.equal(first.generated, "2026-12-10");

    const unchanged = buildCatalog(root, { today: "2026-12-15" });
    assert.equal(unchanged.generated, "2026-12-10");

    writeEntry(
      root,
      "library",
      "beta-pattern",
      [
        "id: beta-pattern",
        "title: Beta Pattern Updated",
        "tier: pattern",
        "type: card",
        "status: usable",
        "stack: react",
        "tags: card",
        "license: MIT",
        "rights: own",
      ],
      "Updated pattern summary."
    );

    const updated = buildCatalog(root, { today: "2026-12-15" });
    assert.equal(updated.generated, "2026-12-15");
    const diskCatalog = JSON.parse(readFileSync(join(root, "catalog.json"), "utf8"));
    assert.equal(diskCatalog.generated, "2026-12-15");
  });
});
