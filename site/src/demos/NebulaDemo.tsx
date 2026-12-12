import NebulaHero from "@/vendor/NebulaHero";
import { usePrefersReducedMotion } from "@/hooks/useReveal";

export default function NebulaDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className="w-full overflow-hidden"
    >
      <NebulaHero
        height={reducedMotion ? "clamp(440px, 68vh, 640px)" : "clamp(520px, 78vh, 720px)"}
        eyebrow="Original pattern"
        headline="Interfaces with gravity."
        body="A WebGL background built from layered noise, warm light and restraint. No textures, no animation library, and it holds still when motion is reduced."
        className={
          reducedMotion
            ? "min-h-[420px] sm:min-h-[520px] [&_.nebula-hero__content]:px-4 [&_.nebula-hero__content]:py-7 [&_.nebula-hero__content]:sm:px-10 [&_.nebula-hero__content]:sm:py-14 [&_.nebula-hero__title]:text-[2.25rem] [&_.nebula-hero__title]:sm:text-6xl [&_.nebula-hero__cta]:transition-none [&_*]:animate-none [&_*]:transition-none"
            : "min-h-[420px] sm:min-h-[520px] [&_.nebula-hero__content]:px-4 [&_.nebula-hero__content]:py-7 [&_.nebula-hero__content]:sm:px-10 [&_.nebula-hero__content]:sm:py-14 [&_.nebula-hero__title]:text-[2.25rem] [&_.nebula-hero__title]:sm:text-6xl"
        }
      />
    </div>
  );
}
