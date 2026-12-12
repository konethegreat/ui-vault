import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = fileURLToPath(new URL("..", import.meta.url));
const DEFAULT_UPSTREAM_DIR = join(DEFAULT_ROOT, "_private", "upstream");

export const LIBRARIES = [
  {
    id: "shadcn-ui",
    library: "shadcn/ui",
    repo: "https://github.com/shadcn-ui/ui",
    source_url: "https://ui.shadcn.com",
    commit: "e4734c7c1a09272e5fad0713cee2b35979eedad4",
    license: "MIT",
    install: "npx shadcn@latest add <name>",
    docLink: (name) => `https://ui.shadcn.com/docs/components/${name}`,
    installFor: (name) => `npx shadcn@latest add ${name}`,
    categories: [{ name: "ui", file: "shadcn.txt" }],
  },
  {
    id: "magic-ui",
    library: "Magic UI",
    repo: "https://github.com/magicuidesign/magicui",
    source_url: "https://magicui.design",
    commit: "2ef6969696aa8ddea19dbaf9a77536285e318694",
    license: "MIT",
    install: "npx shadcn@latest add @magicui/<name>",
    docLink: (name) => `https://magicui.design/docs/components/${name}`,
    installFor: (name) => `npx shadcn@latest add @magicui/${name}`,
    categories: [{ name: "ui", file: "magicui-ui.txt" }],
  },
  {
    id: "react-bits",
    library: "React Bits",
    repo: "https://github.com/DavidHDev/react-bits",
    source_url: "https://reactbits.dev",
    commit: "c58b18c20c0ef0e22a22b01fec3ae2ff59f5d5e3",
    license: "MIT + Commons Clause",
    install: "npx shadcn@latest add @react-bits/<Name>-TS-TW",
    docLink: (_name, category) => `https://github.com/DavidHDev/react-bits/tree/c58b18c20c0ef0e22a22b01fec3ae2ff59f5d5e3/src/ts-tailwind/${category}`,
    installFor: (name) => `npx shadcn@latest add @react-bits/${name}-TS-TW`,
    categories: ["Animations", "Backgrounds", "Components", "Micro", "TextAnimations"].map((category) => ({
      name: category,
      file: `rb-${category}.txt`,
    })),
  },
];

export function readList(file, upstreamDir = DEFAULT_UPSTREAM_DIR) {
  return readFileSync(join(upstreamDir, file), "utf8")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function buildUpstream({
  root = DEFAULT_ROOT,
  upstreamDir = join(root, "_private", "upstream"),
  libraries = LIBRARIES,
  quiet = false,
} = {}) {
  const summary = [];
  for (const library of libraries) {
    const categories = {};
    for (const category of library.categories) {
      categories[category.name] = readList(category.file, upstreamDir).sort((a, b) => a.localeCompare(b));
    }

    const total = Object.values(categories).reduce((sum, names) => sum + names.length, 0);
    const dir = join(root, "sources", library.id);
    mkdirSync(dir, { recursive: true });

    const payload = {
      library: library.library,
      repo: library.repo,
      commit: library.commit,
      source_url: library.source_url,
      license: library.license,
      install: library.install,
      categories,
    };

    writeFileSync(join(dir, "components.json"), JSON.stringify(payload, null, 2) + "\n");

    const lines = [
      `# ${library.library} component index`,
      "",
      `${total} components, pinned to commit [\`${library.commit.slice(0, 7)}\`](${library.repo}/tree/${library.commit}). License: ${library.license}.`,
      "",
      "Install one:",
      "",
      "```bash",
      library.install,
      "```",
      "",
      "| Component | Category | Install | Source |",
      "| --- | --- | --- | --- |",
    ];

    for (const [category, names] of Object.entries(categories)) {
      for (const name of names) {
        lines.push(`| ${name} | ${category} | \`${library.installFor(name)}\` | [link](${library.docLink(name, category)}) |`);
      }
    }

    lines.push("", `This index is generated from the upstream repository. No component source is hosted in this vault. See [entry.md](entry.md) for license and usage terms.`, "");

    writeFileSync(join(dir, "components.md"), lines.join("\n"));
    summary.push({ id: library.id, library: library.library, total, payload });
    if (!quiet) {
      console.log(`${library.library}: ${total} components`);
    }
  }
  return { libraries: summary };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  buildUpstream();
}
