import MascotPortfolioHero from "@/vendor/MascotPortfolioHero";
import { usePrefersReducedMotion } from "@/hooks/useReveal";

export default function MascotPortfolioDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className="w-full min-h-[440px] overflow-hidden sm:min-h-[540px]"
    >
      <MascotPortfolioHero
        height={reducedMotion ? "clamp(480px, 75svh, 760px)" : "clamp(500px, 78svh, 780px)"}
        minHeight="440px"
        className={reducedMotion ? "animate-none [&_*]:animate-none [&_*]:transition-none" : undefined}
      />
    </div>
  );
}
