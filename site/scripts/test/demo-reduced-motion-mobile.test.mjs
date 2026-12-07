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

test("usePrefersReducedMotion subscribes to prefers-reduced-motion media query", () => {
  const src = readFileSync(join(siteRoot, "src", "hooks", "useReveal.ts"), "utf8");
  assert.match(src, /export\s+function\s+usePrefersReducedMotion\(\)/);
  assert.match(src, /\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(src, /addEventListener\("change"/);
  assert.match(src, /removeEventListener\("change"/);
});
