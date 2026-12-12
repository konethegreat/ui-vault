import { Hero } from "@/vendor/AnimatedHero";
import { usePrefersReducedMotion } from "@/hooks/useReveal";

export default function AnimatedHeroDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className={
        reducedMotion
          ? "bg-paper px-4 py-8 text-ink sm:px-6 sm:py-12 [&_.container]:px-0 [&_.py-20]:py-6 [&_.py-20]:sm:py-14 [&_.py-20]:lg:py-24 [&_*]:animate-none [&_*]:transition-none [&_h1]:text-3xl [&_h1]:sm:text-5xl [&_h1]:md:text-7xl [&_p]:text-base [&_p]:sm:text-lg"
          : "bg-paper px-4 py-8 text-ink sm:px-6 sm:py-12 [&_.container]:px-0 [&_.py-20]:py-6 [&_.py-20]:sm:py-14 [&_.py-20]:lg:py-24 [&_h1]:text-3xl [&_h1]:sm:text-5xl [&_h1]:md:text-7xl [&_p]:text-base [&_p]:sm:text-lg"
      }
    >
      <Hero />
    </div>
  );
}
