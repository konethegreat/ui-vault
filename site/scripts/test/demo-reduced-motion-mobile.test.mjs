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

test("usePrefersReducedMotion subscribes to prefers-reduced-motion media query", () => {
  const src = readFileSync(join(siteRoot, "src", "hooks", "useReveal.ts"), "utf8");
  assert.match(src, /export\s+function\s+usePrefersReducedMotion\(\)/);
  assert.match(src, /\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(src, /addEventListener\("change"/);
  assert.match(src, /removeEventListener\("change"/);
});
