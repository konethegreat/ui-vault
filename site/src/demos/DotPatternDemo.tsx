import { DotPattern } from "@/vendor/DotPattern";
import { usePrefersReducedMotion } from "@/hooks/useReveal";

export default function DotPatternDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className="relative flex min-h-48 items-center justify-center overflow-hidden bg-stone-50 px-4 py-8 text-center sm:min-h-56 sm:px-6">
      <DotPattern
        width={18}
        height={18}
        cr={1.2}
        glow={!reducedMotion}
        className="text-stone-400/60 [mask-image:radial-gradient(340px_circle_at_center,black,transparent)]"
      />
      <div className="relative">
        <p className="text-base font-medium text-stone-800 sm:text-lg">
          Texture without an image request
        </p>
        <p className="mt-1 text-sm text-stone-500">
          An SVG grid sized to its container, with optional glow.
        </p>
      </div>
    </div>
  );
}
