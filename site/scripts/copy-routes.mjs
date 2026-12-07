import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DIST_DIR = join(here, "..", "dist");
export const ROUTES = ["demos", "catalog", "use", "rights", "privacy", "takedown"];

/**
 * Copies dist/index.html into static route directories and 404.html for GitHub Pages.
 * @param {string} [distDir]
 * @param {string[]} [routes]
 * @returns {Promise<{ distDir: string, routeCount: number, routes: string[] }>}
 */
export async function copyRoutes(distDir = DEFAULT_DIST_DIR, routes = ROUTES) {
  const dist = resolve(distDir);
  const indexHtml = join(dist, "index.html");

  for (const route of routes) {
    await mkdir(join(dist, route), { recursive: true });
    await copyFile(indexHtml, join(dist, route, "index.html"));
  }

  // GitHub Pages serves 404.html for unknown paths, which keeps deep links working.
  await copyFile(indexHtml, join(dist, "404.html"));

  return {
    distDir: dist,
    routeCount: routes.length,
    routes: [...routes],
  };
}

async function main() {
  const targetArg = process.argv[2];
  const distDir = targetArg ? resolve(targetArg) : DEFAULT_DIST_DIR;
  const result = await copyRoutes(distDir);
  console.log(`Wrote ${result.routeCount} route entry points and 404.html`);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  await main();
}
