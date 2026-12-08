import PortalCarousel, { type PortalCarouselImage } from "@/vendor/PortalCarousel";
import { usePrefersReducedMotion } from "@/hooks/useReveal";
import amberFold from "@/assets/portal/amber-fold.webp";
import emberRipple from "@/assets/portal/ember-ripple.webp";
import glassPassage from "@/assets/portal/glass-passage.webp";
import ironBloom from "@/assets/portal/iron-bloom.webp";
import lightBeam from "@/assets/portal/light-beam.webp";

const images: PortalCarouselImage[] = [
  {
    src: amberFold,
    title: "Amber Fold",
    alt: "A folded amber paper ribbon lit from the side against a dark wall",
  },
  {
    src: glassPassage,
    title: "Glass Passage",
    alt: "A corridor of amber-lit glass arches receding into shadow",
  },
  {
    src: emberRipple,
    title: "Ember Ripple",
    alt: "Concentric ripples spreading across black water under warm light",
  },
  {
    src: lightBeam,
    title: "Light Beam",
    alt: "A volumetric beam of warm light falling through a narrow slot in a wall",
  },
  {
    src: ironBloom,
    title: "Iron Bloom",
    alt: "A brass bloom sculpture with dark patina and a soft rim light",
  },
];

export default function PortalCarouselDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className="bg-[#0a0a08] text-paper">
      <div className="mx-auto max-w-[1000px] px-4 pb-5 pt-8 sm:px-8 sm:pb-6 sm:pt-16">
        <p className="label text-amber">Third-party · MPL 2.0</p>
        <h4 className="mt-3 max-w-xl font-display text-[1.75rem] leading-[1.05] tracking-tight sm:text-4xl">
          The next image is the handle.
        </h4>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-paper/55">
          Click the stage and the parked preview becomes the frame. Five stills from the same warm
          study, one GSAP expansion, no arrows and no dots.
        </p>
      </div>

      <PortalCarousel
        images={images}
        label="Next"
        thumbWidth={200}
        duration={reducedMotion ? 0.01 : 1.2}
        followSpeed={reducedMotion ? 1 : 0.14}
        className="h-[min(62svh,540px)]! min-h-[340px] sm:h-[min(74svh,660px)]! sm:min-h-[420px]"
      />

      <div className="mx-auto max-w-[1000px] px-4 py-6 sm:px-8 sm:py-8">
        <p className="border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/55">
          Vendored with its license notice · five generated stills · keyboard reachable preview
        </p>
      </div>
    </div>
  );
}
