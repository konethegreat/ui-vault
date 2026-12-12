import { OrbitSceneCard } from "@/vendor/OrbitSceneCard";
import { usePrefersReducedMotion } from "@/hooks/useReveal";

export default function OrbitSceneCardDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className={
        reducedMotion
          ? "w-full overflow-hidden [&_.orbit-card__copy]:px-4 [&_.orbit-card__copy]:py-6 [&_.orbit-card__copy]:sm:px-8 [&_.orbit-card__copy]:sm:py-10 [&_.orbit-card__title]:text-[2rem] [&_.orbit-card__title]:sm:text-5xl [&_.orbit-card__stage]:min-h-[240px] [&_.orbit-card__stage]:sm:min-h-0 [&_.orbit-card__orb]:blur-none [&_*]:animate-none [&_*]:transition-none"
          : "w-full overflow-hidden [&_.orbit-card__copy]:px-4 [&_.orbit-card__copy]:py-6 [&_.orbit-card__copy]:sm:px-8 [&_.orbit-card__copy]:sm:py-10 [&_.orbit-card__title]:text-[2rem] [&_.orbit-card__title]:sm:text-5xl [&_.orbit-card__stage]:min-h-[240px] [&_.orbit-card__stage]:sm:min-h-0"
      }
    >
      <OrbitSceneCard
        height={reducedMotion ? "clamp(420px, 60vh, 560px)" : "clamp(460px, 66vh, 620px)"}
        headingLevel="h3"
      />
    </div>
  );
}
