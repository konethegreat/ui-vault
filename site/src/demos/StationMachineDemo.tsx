import { StationMachine } from "@/vendor/StationMachine";
import { usePrefersReducedMotion } from "@/hooks/useReveal";

export default function StationMachineDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className={
        reducedMotion
          ? "w-full overflow-hidden [&_.station-machine__hud]:p-4 [&_.station-machine__hud]:sm:p-7 [&_.station-machine__title]:text-2xl [&_.station-machine__title]:sm:text-4xl [&_.station-machine__controls]:gap-1.5 [&_.station-machine__controls]:sm:gap-2 [&_.station-machine__button]:transition-none [&_*]:animate-none [&_*]:transition-none"
          : "w-full overflow-hidden [&_.station-machine__hud]:p-4 [&_.station-machine__hud]:sm:p-7 [&_.station-machine__title]:text-2xl [&_.station-machine__title]:sm:text-4xl [&_.station-machine__controls]:gap-1.5 [&_.station-machine__controls]:sm:gap-2"
      }
    >
      <StationMachine
        height={reducedMotion ? "clamp(420px, 60vh, 580px)" : "clamp(460px, 66vh, 660px)"}
        headingLevel="h3"
      />
    </div>
  );
}
