import { AnimatedShinyText } from "@/vendor/AnimatedShinyText";
import { usePrefersReducedMotion } from "@/hooks/useReveal";

export default function ShinyTextDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 px-4 py-6 text-center sm:min-h-44 sm:px-6">
      <span className="text-xs font-medium uppercase tracking-[0.18em] text-stone-400">
        Registry update
      </span>
      <AnimatedShinyText
        className={
          reducedMotion
            ? "max-w-none animate-none bg-none text-xl font-medium tracking-tight text-stone-800 sm:text-3xl"
            : "max-w-none text-xl font-medium tracking-tight text-stone-700 sm:text-3xl"
        }
      >
        Four new components this week
      </AnimatedShinyText>
      <span className="max-w-xs text-sm text-stone-500 sm:max-w-none">
        A moving highlight on a single line of text.
      </span>
    </div>
  );
}
