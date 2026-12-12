import SculptureHero from "@/vendor/SculptureHero";
import { usePrefersReducedMotion } from "@/hooks/useReveal";
import sculpture from "../assets/liquid-sculpture.webp";

export default function LiquidSculptureDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className="w-full overflow-hidden"
    >
      <SculptureHero
        src={sculpture}
        mobileSrc={sculpture}
        imageAlt="Abstract sculpture of interwoven metallic filaments and suspended particles"
        imageBackground="#EAE9E7"
        interactive={!reducedMotion}
        ambient={false}
        intro={false}
        height={reducedMotion ? "clamp(480px, 76svh, 760px)" : "clamp(600px, 86svh, 860px)"}
        className={
          reducedMotion
            ? "min-h-[460px] sm:min-h-[600px] [&_.sh-content]:px-4 [&_.sh-content]:pb-8 [&_.sh-content]:sm:px-8 [&_.sh-content]:sm:pb-12 [&_.sh-canvas]:transition-none [&_.sh-fallback]:transition-none [&_.sh-btn]:transition-none [&_.sh-hint::before]:animate-none"
            : "min-h-[460px] sm:min-h-[600px] [&_.sh-content]:px-4 [&_.sh-content]:pb-8 [&_.sh-content]:sm:px-8 [&_.sh-content]:sm:pb-12"
        }
      />
    </div>
  );
}
