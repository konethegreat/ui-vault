import { EditorialImageAccordion } from "@/vendor/EditorialImageAccordion";
import { usePrefersReducedMotion } from "@/hooks/useReveal";
import acrylic from "@/assets/studies/acrylic.webp";
import arches from "@/assets/studies/arches.webp";
import beam from "@/assets/studies/beam.webp";
import glassPlanes from "@/assets/studies/glass-planes.webp";
import liquidSphere from "@/assets/studies/liquid-sphere.webp";

const items = [
  {
    src: glassPlanes,
    title: "Layering",
    description:
      "Depth comes from overlap before it comes from blur. A few planes at different distances do more than a stack of effects.",
    width: 900,
    height: 900,
  },
  {
    src: beam,
    title: "Light",
    description:
      "One warm beam sets the direction for the whole frame. Everything else stays quiet so the light has somewhere to land.",
    width: 900,
    height: 900,
  },
  {
    src: arches,
    title: "Structure",
    description:
      "Repeating arches give the eye a rhythm and a scale reference. Repetition is what makes the single break feel deliberate.",
    width: 900,
    height: 900,
  },
  {
    src: acrylic,
    title: "Surface",
    description:
      "A translucent surface picks up the color around it. Small differences in finish are enough to separate two neighbouring forms.",
    width: 900,
    height: 900,
  },
  {
    src: liquidSphere,
    title: "Depth",
    description:
      "A soft edge and a slow falloff push a shape back. Sharper edges pull it forward, so the frame reads without any labels.",
    width: 900,
    height: 900,
  },
];

export default function EditorialImageAccordionDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className={
        reducedMotion
          ? "bg-[#f8f4ec] px-4 py-6 sm:px-8 sm:py-10 [&_.eia__image]:transition-none [&_.eia__tab]:transition-none"
          : "bg-[#f8f4ec] px-4 py-6 sm:px-8 sm:py-10"
      }
    >
      <div className="mb-4 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-3">
        <p className="label text-ink/40">Interaction · tab pattern</p>
        <p className="max-w-full text-left text-[11px] leading-relaxed text-ink/65 sm:max-w-xs sm:text-right">
          Hover with a mouse, click or tap, or use the arrow keys. One caption follows the active
          panel.
        </p>
      </div>

      <EditorialImageAccordion label="Studies in form" items={items} />
    </div>
  );
}
