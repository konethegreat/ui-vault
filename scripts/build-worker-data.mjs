import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { readJsonIfExists, resolveGenerated } from "./lib.mjs";

const DEFAULT_ROOT = fileURLToPath(new URL("..", import.meta.url));

export function buildWorkerData(root = DEFAULT_ROOT, { today } = {}) {
  const catalog = JSON.parse(readFileSync(join(root, "catalog.json"), "utf8"));
  const dataPath = join(root, "worker", "src", "data.json");

  const entries = catalog.entries.map((entry) => {
    const { prompt_url: _promptUrl, ...rest } = entry;
    return {
      ...rest,
      prompt: readFileSync(join(root, entry.prompt), "utf8").replace(/\r\n/g, "\n"),
    };
  });

  const data = {
    name: "ui-vault",
    owner: "Kone Tshivhinda",
    generated: "",
    counts: catalog.counts,
    entries,
    upstream: catalog.upstream,
  };

  // Worker data also carries prompt text, which catalog.json does not, so it keeps its own stamp:
  // unchanged content keeps the committed date, and a prompt-only edit takes the current date.
  data.generated = resolveGenerated(readJsonIfExists(dataPath), data, today);

  writeFileSync(dataPath, JSON.stringify(data) + "\n");
  return { data, entries, catalog };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { entries, catalog } = buildWorkerData(DEFAULT_ROOT);
  console.log(`Wrote worker data: ${entries.length} entries, ${catalog.upstream.length} libraries`);
}
