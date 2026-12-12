import { InteractiveRobotCard } from "@/vendor/InteractiveRobotCard";
import { usePrefersReducedMotion } from "@/hooks/useReveal";

export default function InteractiveRobotCardDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className={
        reducedMotion
          ? "w-full overflow-hidden [&_.robot-card__copy]:px-4 [&_.robot-card__copy]:py-6 [&_.robot-card__copy]:sm:px-8 [&_.robot-card__copy]:sm:py-10 [&_.robot-card__title]:text-[2rem] [&_.robot-card__title]:sm:text-5xl [&_.robot-card__stage]:min-h-[260px] [&_.robot-card__stage]:sm:min-h-0 [&_.robot-card__wash]:blur-none [&_*]:animate-none [&_*]:transition-none"
          : "w-full overflow-hidden [&_.robot-card__copy]:px-4 [&_.robot-card__copy]:py-6 [&_.robot-card__copy]:sm:px-8 [&_.robot-card__copy]:sm:py-10 [&_.robot-card__title]:text-[2rem] [&_.robot-card__title]:sm:text-5xl [&_.robot-card__stage]:min-h-[260px] [&_.robot-card__stage]:sm:min-h-0"
      }
    >
      <InteractiveRobotCard
        height={reducedMotion ? "clamp(420px, 60vh, 560px)" : "clamp(460px, 66vh, 620px)"}
        headingLevel="h3"
      />
    </div>
  );
}
