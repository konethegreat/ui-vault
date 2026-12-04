import { readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DIST_DIR = join(here, "..", "dist");
export const EXPECTED_ROUTES = ["demos", "catalog", "use", "rights", "privacy", "takedown"];
export const EXPECTED_FILES = ["index.html", "404.html", "catalog.json"];
export const EXPECTED_DIRS = ["prompts", "licenses"];

function isFile(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function isNonEmptyDir(path) {
  try {
    if (!statSync(path).isDirectory()) return { exists: false, count: 0 };
    const entries = readdirSync(path);
    return { exists: true, count: entries.length };
  } catch {
    return { exists: false, count: 0 };
  }
}

/**
 * Verifies that all expected static build artifacts exist in the built site directory.
 * @param {string} distDir
 * @returns {{ ok: boolean, missing: string[], counts: Record<string, number> }}
 */
export function verifyDist(distDir = DEFAULT_DIST_DIR) {
  const root = resolve(distDir);
  const missing = [];
  const counts = {};

  let rootIsDir = false;
  try {
    rootIsDir = statSync(root).isDirectory();
  } catch {
    rootIsDir = false;
  }

  if (!rootIsDir) {
    return {
      ok: false,
      missing: [`dist directory (${root})`],
      counts,
    };
  }

  for (const file of EXPECTED_FILES) {
    if (!isFile(join(root, file))) {
      missing.push(file);
    }
  }

  for (const route of EXPECTED_ROUTES) {
    const entry = `${route}/index.html`;
    if (!isFile(join(root, route, "index.html"))) {
      missing.push(entry);
    }
  }

  for (const dir of EXPECTED_DIRS) {
    const result = isNonEmptyDir(join(root, dir));
    counts[dir] = result.count;
    if (!result.exists) {
      missing.push(`${dir}/`);
    } else if (result.count === 0) {
      missing.push(`${dir}/ (empty directory)`);
    }
  }

  return {
    ok: missing.length === 0,
    missing,
    counts,
  };
}

function main() {
  const targetArg = process.argv[2];
  const distDir = targetArg ? resolve(targetArg) : DEFAULT_DIST_DIR;
  const result = verifyDist(distDir);

  if (!result.ok) {
    console.error(`Site dist verification failed for ${distDir}:`);
    for (const item of result.missing) {
      console.error(`  - missing: ${item}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    `Verified ${distDir}: ${EXPECTED_ROUTES.length} routes, ${EXPECTED_FILES.join(", ")}, prompts/ (${result.counts.prompts} files), licenses/ (${result.counts.licenses} files)`
  );
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main();
}
