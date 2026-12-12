import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const siteRoot = join(here, "..", "..");

test("DotPatternDemo respects prefers-reduced-motion and 390px mobile spacing", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "DotPatternDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /glow=\{!reducedMotion\}/);

  for (const token of ["min-h-48", "px-4", "py-8", "sm:min-h-56", "sm:px-6", "text-base", "sm:text-lg"]) {
    assert.ok(src.includes(token), `Expected DotPatternDemo to include responsive class ${token}`);
  }
});

test("NumberTickerDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "NumberTickerDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /startValue=\{reducedMotion\s*\?\s*stat\.value\s*:\s*0\}/);
  assert.match(src, /key=\{`\$\{stat\.label\}-\$\{reducedMotion\s*\?\s*"reduced"\s*:\s*"motion"\}`\}/);

  for (const token of ["grid-cols-1", "sm:grid-cols-3", "px-4", "py-7", "sm:px-6", "sm:py-10", "text-3xl", "sm:text-4xl"]) {
    assert.ok(src.includes(token), `Expected NumberTickerDemo to include responsive class ${token}`);
  }
});

test("MarqueeDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "MarqueeDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /if\s*\(reducedMotion\)/);

  for (const token of ["grid-cols-1", "sm:grid-cols-2", "lg:grid-cols-3", "w-52", "sm:w-60", "p-4", "sm:p-5"]) {
    assert.ok(src.includes(token), `Expected MarqueeDemo to include responsive class ${token}`);
  }
});

test("ShinyTextDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "ShinyTextDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /reducedMotion[\s\S]*animate-none/);

  for (const token of ["min-h-40", "px-4", "sm:min-h-44", "sm:px-6", "text-xl", "sm:text-3xl", "max-w-xs", "sm:max-w-none"]) {
    assert.ok(src.includes(token), `Expected ShinyTextDemo to include responsive class ${token}`);
  }
});

test("PortalCarouselDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "PortalCarouselDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /duration=\{reducedMotion\s*\?\s*0\.01\s*:\s*1\.2\}/);
  assert.match(src, /followSpeed=\{reducedMotion\s*\?\s*1\s*:\s*0\.14\}/);

  for (const token of ["px-4", "pt-8", "sm:px-8", "sm:pt-16", "text-[1.75rem]", "sm:text-4xl", "min-h-[340px]", "sm:min-h-[420px]"]) {
    assert.ok(src.includes(token), `Expected PortalCarouselDemo to include responsive class ${token}`);
  }
});

test("SpotlightGlowCardDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "SpotlightGlowCardDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /reducedMotion[\s\S]*transition-none/);

  for (const token of ["px-4", "py-8", "sm:px-8", "sm:py-16", "grid-cols-1", "md:grid-cols-3", "min-h-52", "sm:min-h-[264px]"]) {
    assert.ok(src.includes(token), `Expected SpotlightGlowCardDemo to include responsive class ${token}`);
  }
});

test("AnimatedHeroDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "AnimatedHeroDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /reducedMotion[\s\S]*animate-none/);
  assert.match(src, /reducedMotion[\s\S]*transition-none/);

  for (const token of ["px-4", "py-8", "sm:px-6", "sm:py-12", "[&_h1]:text-3xl", "[&_h1]:sm:text-5xl", "[&_p]:text-base", "[&_p]:sm:text-lg"]) {
    assert.ok(src.includes(token), `Expected AnimatedHeroDemo to include responsive class ${token}`);
  }
});

test("ButtonDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "ButtonDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /reducedMotion[\s\S]*\[&_.ui-button\]:transition-none/);
  assert.match(src, /reducedMotion[\s\S]*\[&_.ui-button__spinner\]:animate-none/);

  for (const token of ["grid-cols-1", "gap-6", "p-4", "sm:gap-8", "sm:p-8", "md:grid-cols-2"]) {
    assert.ok(src.includes(token), `Expected ButtonDemo to include responsive class ${token}`);
  }
});

test("DepthZoomParallaxDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "DepthZoomParallaxDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /reducedMotion[\s\S]*will-change-auto/);

  for (const token of ["px-4", "pt-8", "sm:px-8", "sm:pt-16", "text-[1.75rem]", "sm:text-4xl", "pb-8", "sm:pb-12"]) {
    assert.ok(src.includes(token), `Expected DepthZoomParallaxDemo to include responsive class ${token}`);
  }
});

test("EditorialImageAccordionDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "EditorialImageAccordionDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /reducedMotion[\s\S]*\[&_.eia__image\]:transition-none/);
  assert.match(src, /reducedMotion[\s\S]*\[&_.eia__tab\]:transition-none/);

  for (const token of ["px-4", "py-6", "sm:px-8", "sm:py-10", "flex-col", "sm:flex-row", "max-w-full", "sm:max-w-xs"]) {
    assert.ok(src.includes(token), `Expected EditorialImageAccordionDemo to include responsive class ${token}`);
  }
});

test("GlassFolderCardsDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "GlassFolderCardsDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /appear=\{!reducedMotion\}/);
  assert.match(src, /reducedMotion[\s\S]*animate-none/);

  for (const token of ["px-4", "py-10", "sm:px-6", "sm:py-16", "gap-y-6", "sm:gap-y-8", "mt-8", "sm:mt-10"]) {
    assert.ok(src.includes(token), `Expected GlassFolderCardsDemo to include responsive class ${token}`);
  }
});

test("MascotPortfolioDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "MascotPortfolioDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /reducedMotion[\s\S]*animate-none/);
  assert.match(src, /reducedMotion[\s\S]*transition-none/);

  for (const token of ["min-h-[440px]", "sm:min-h-[540px]", "overflow-hidden", "clamp(480px, 75svh, 760px)"]) {
    assert.ok(src.includes(token), `Expected MascotPortfolioDemo to include responsive class ${token}`);
  }
});

test("InteractiveRobotCardDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "InteractiveRobotCardDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /reducedMotion[\s\S]*\[&_\.robot-card__wash\]:blur-none/);
  assert.match(src, /reducedMotion[\s\S]*animate-none/);
  assert.match(src, /reducedMotion[\s\S]*transition-none/);

  for (const token of [
    "overflow-hidden",
    "[&_.robot-card__copy]:px-4",
    "[&_.robot-card__copy]:sm:px-8",
    "[&_.robot-card__title]:text-[2rem]",
    "[&_.robot-card__title]:sm:text-5xl",
    "[&_.robot-card__stage]:min-h-[260px]",
  ]) {
    assert.ok(src.includes(token), `Expected InteractiveRobotCardDemo to include responsive class ${token}`);
  }
});

test("LiquidSculptureDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "LiquidSculptureDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /interactive=\{!reducedMotion\}/);
  assert.match(src, /ambient=\{false\}/);
  assert.match(src, /intro=\{false\}/);
  assert.match(src, /reducedMotion[\s\S]*\[&_\.sh-hint::before\]:animate-none/);
  assert.match(src, /reducedMotion[\s\S]*\[&_\.sh-canvas\]:transition-none/);

  for (const token of [
    "overflow-hidden",
    "min-h-[460px]",
    "sm:min-h-[600px]",
    "[&_.sh-content]:px-4",
    "[&_.sh-content]:sm:px-8",
  ]) {
    assert.ok(src.includes(token), `Expected LiquidSculptureDemo to include responsive class ${token}`);
  }
});

test("NebulaDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "NebulaDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /reducedMotion[\s\S]*\[&_\.nebula-hero__cta\]:transition-none/);
  assert.match(src, /reducedMotion[\s\S]*animate-none/);

  for (const token of [
    "overflow-hidden",
    "min-h-[420px]",
    "sm:min-h-[520px]",
    "[&_.nebula-hero__content]:px-4",
    "[&_.nebula-hero__content]:sm:px-10",
    "[&_.nebula-hero__title]:text-[2.25rem]",
    "[&_.nebula-hero__title]:sm:text-6xl",
  ]) {
    assert.ok(src.includes(token), `Expected NebulaDemo to include responsive class ${token}`);
  }
});

test("OrbitSceneCardDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "OrbitSceneCardDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /reducedMotion[\s\S]*\[&_\.orbit-card__orb\]:blur-none/);
  assert.match(src, /reducedMotion[\s\S]*animate-none/);
  assert.match(src, /reducedMotion[\s\S]*transition-none/);

  for (const token of [
    "overflow-hidden",
    "[&_.orbit-card__copy]:px-4",
    "[&_.orbit-card__copy]:sm:px-8",
    "[&_.orbit-card__title]:text-[2rem]",
    "[&_.orbit-card__title]:sm:text-5xl",
    "[&_.orbit-card__stage]:min-h-[240px]",
  ]) {
    assert.ok(src.includes(token), `Expected OrbitSceneCardDemo to include responsive class ${token}`);
  }
});

test("RocketFieldHeroDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "RocketFieldHeroDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /reducedMotion[\s\S]*\[&_\.rocket-field__dot\]:animate-none/);
  assert.match(src, /reducedMotion[\s\S]*\[&_\.rocket-field__cta\]:transition-none/);

  for (const token of [
    "overflow-hidden",
    "min-h-[440px]",
    "sm:min-h-[540px]",
    "[&_.rocket-field__content]:px-4",
    "[&_.rocket-field__content]:sm:px-10",
    "[&_.rocket-field__title]:text-[2.25rem]",
    "[&_.rocket-field__title]:sm:text-6xl",
  ]) {
    assert.ok(src.includes(token), `Expected RocketFieldHeroDemo to include responsive class ${token}`);
  }
});

test("StationMachineDemo respects prefers-reduced-motion and 390px mobile layout", () => {
  const src = readFileSync(join(siteRoot, "src", "demos", "StationMachineDemo.tsx"), "utf8");
  assert.match(src, /import\s+\{[^}]*usePrefersReducedMotion[^}]*\}\s+from\s+"@\/hooks\/useReveal"/);
  assert.match(src, /const\s+reducedMotion\s*=\s*usePrefersReducedMotion\(\)/);
  assert.match(src, /data-reduced-motion=/);
  assert.match(src, /reducedMotion[\s\S]*\[&_\.station-machine__button\]:transition-none/);
  assert.match(src, /reducedMotion[\s\S]*animate-none/);

  for (const token of [
    "overflow-hidden",
    "[&_.station-machine__hud]:p-4",
    "[&_.station-machine__hud]:sm:p-7",
    "[&_.station-machine__title]:text-2xl",
    "[&_.station-machine__title]:sm:text-4xl",
    "[&_.station-machine__controls]:gap-1.5",
  ]) {
    assert.ok(src.includes(token), `Expected StationMachineDemo to include responsive class ${token}`);
  }
});

test("usePrefersReducedMotion subscribes to prefers-reduced-motion media query", () => {
  const src = readFileSync(join(siteRoot, "src", "hooks", "useReveal.ts"), "utf8");
  assert.match(src, /export\s+function\s+usePrefersReducedMotion\(\)/);
  assert.match(src, /\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(src, /addEventListener\("change"/);
  assert.match(src, /removeEventListener\("change"/);
});
