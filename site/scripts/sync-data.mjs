import { copyFile, mkdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_ROOT_DIR = join(here, "..", "..");
export const DEFAULT_SITE_DIR = join(here, "..");

export const LICENSE_FILES = [
  ["references/magic-ui-LICENSE.md", "magic-ui.txt"],
  ["references/liquid-sculpture-hero/LICENSE.md", "liquid-sculpture.txt"],
  ["references/mascot-portfolio-hero/LICENSE.md", "mascot-portfolio.txt"],
  ["references/glass-folder-cards/LICENSE.md", "glass-folder-cards.txt"],
  ["references/fonts-LICENSE.txt", "fonts.txt"],
  ["references/portal-carousel/LICENSE.md", "portal-carousel.txt"],
  ["references/animated-hero/LICENSE.md", "animated-hero.txt"],
  ["references/gsap-LICENSE.txt", "gsap.txt"],
];

// The reference entries hold the published source. The site imports a byte-for-byte
// copy so the files resolve React from this package instead of the repository root.
export const VENDOR_FILES = [
  ["references/liquid-sculpture-hero/SculptureHero.tsx", "SculptureHero.tsx"],
  ["references/mascot-portfolio-hero/MascotPortfolioHero.tsx", "MascotPortfolioHero.tsx"],
  ["references/glass-folder-cards/GlassFolderCards.tsx", "GlassFolderCards.tsx"],
  ["references/marquee/Marquee.tsx", "Marquee.tsx"],
  ["references/animated-shiny-text/AnimatedShinyText.tsx", "AnimatedShinyText.tsx"],
  ["references/number-ticker/NumberTicker.tsx", "NumberTicker.tsx"],
  ["references/dot-pattern/DotPattern.tsx", "DotPattern.tsx"],
  ["library/button/Button.tsx", "Button.tsx"],
  ["library/button/button.css", "button.css"],
  ["library/nebula-hero/NebulaHero.tsx", "NebulaHero.tsx"],
  ["library/nebula-hero/nebula-hero.css", "nebula-hero.css"],
  ["library/depth-zoom-parallax/DepthZoomParallax.tsx", "DepthZoomParallax.tsx"],
  ["library/depth-zoom-parallax/depth-zoom-parallax.css", "depth-zoom-parallax.css"],
  ["library/editorial-image-accordion/EditorialImageAccordion.tsx", "EditorialImageAccordion.tsx"],
  ["library/editorial-image-accordion/editorial-image-accordion.css", "editorial-image-accordion.css"],
  ["library/station-machine/StationMachine.tsx", "StationMachine.tsx"],
  ["library/station-machine/station-machine.css", "station-machine.css"],
  ["library/rocket-field-hero/RocketFieldHero.tsx", "RocketFieldHero.tsx"],
  ["library/rocket-field-hero/rocket-field-hero.css", "rocket-field-hero.css"],
  ["references/portal-carousel/PortalCarousel.tsx", "PortalCarousel.tsx"],
  ["library/spotlight-glow-card/SpotlightGlowCard.tsx", "SpotlightGlowCard.tsx"],
  ["library/spotlight-glow-card/spotlight-glow-card.css", "spotlight-glow-card.css"],
  ["references/animated-hero/AnimatedHero.tsx", "AnimatedHero.tsx"],
  ["library/orbit-scene-card/OrbitSceneCard.tsx", "OrbitSceneCard.tsx"],
  ["library/orbit-scene-card/orbit-scene-card.css", "orbit-scene-card.css"],
  ["library/interactive-robot-card/InteractiveRobotCard.tsx", "InteractiveRobotCard.tsx"],
  ["library/interactive-robot-card/interactive-robot-card.css", "interactive-robot-card.css"],
];

/**
 * Syncs catalog.json, entry prompts, license notices, and vendor sources into the site directory.
 * @param {{ rootDir?: string, siteDir?: string }} [options]
 * @returns {Promise<{ entryCount: number, vendorCount: number, licenseCount: number }>}
 */
export async function syncData({ rootDir = DEFAULT_ROOT_DIR, siteDir = DEFAULT_SITE_DIR } = {}) {
  const root = resolve(rootDir);
  const site = resolve(siteDir);

  await mkdir(join(site, "public"), { recursive: true });
  await copyFile(join(root, "catalog.json"), join(site, "public", "catalog.json"));

  // Prompts are served from the site so the copy buttons work without the API.
  const catalog = JSON.parse(await readFile(join(root, "catalog.json"), "utf8"));
  await mkdir(join(site, "public", "prompts"), { recursive: true });
  for (const entry of catalog.entries) {
    await copyFile(join(root, entry.prompt), join(site, "public", "prompts", `${entry.id}.md`));
  }

  // The built site bundles third-party code, so it must also serve their notices.
  await mkdir(join(site, "public", "licenses"), { recursive: true });
  for (const [from, name] of LICENSE_FILES) {
    await copyFile(join(root, from), join(site, "public", "licenses", name));
  }

  await mkdir(join(site, "src", "vendor"), { recursive: true });
  for (const [from, name] of VENDOR_FILES) {
    await copyFile(join(root, from), join(site, "src", "vendor", name));
  }

  return {
    entryCount: catalog.entries.length,
    vendorCount: VENDOR_FILES.length,
    licenseCount: LICENSE_FILES.length,
  };
}

async function main() {
  const rootDir = process.argv[2] ? resolve(process.argv[2]) : DEFAULT_ROOT_DIR;
  const siteDir = process.argv[3] ? resolve(process.argv[3]) : DEFAULT_SITE_DIR;
  const result = await syncData({ rootDir, siteDir });
  console.log(
    `Synced catalog, ${result.entryCount} prompts, ${result.vendorCount} component sources and ${result.licenseCount} license notices into the site`
  );
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  await main();
}
