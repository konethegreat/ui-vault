import { RocketFieldHero } from "@/vendor/RocketFieldHero";
import { usePrefersReducedMotion } from "@/hooks/useReveal";
import { REPO } from "@/lib/catalog";

const PRIMARY = {
  label: "Read the code",
  href: `${REPO}/blob/main/library/rocket-field-hero/RocketFieldHero.tsx`,
};

const SECONDARY = {
  label: "Open the entry",
  href: `${REPO}/blob/main/library/rocket-field-hero/entry.md`,
};

export default function RocketFieldHeroDemo() {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className="w-full overflow-hidden"
    >
      <RocketFieldHero
        height={reducedMotion ? "clamp(440px, 64vh, 640px)" : "clamp(540px, 74vh, 720px)"}
        headingLevel="h2"
        eyebrow="Original · canvas"
        headline="A field of small launches."
        body="Stars drift in depth while rockets climb from the horizon on their own trails. Click the sky to send one up. It pauses off screen and holds a still frame when motion is reduced."
        primaryCta={PRIMARY}
        secondaryCta={SECONDARY}
        className={
          reducedMotion
            ? "min-h-[440px] sm:min-h-[540px] [&_.rocket-field__content]:px-4 [&_.rocket-field__content]:py-6 [&_.rocket-field__content]:sm:px-10 [&_.rocket-field__content]:sm:py-12 [&_.rocket-field__title]:text-[2.25rem] [&_.rocket-field__title]:sm:text-6xl [&_.rocket-field__dot]:animate-none [&_.rocket-field__cta]:transition-none [&_*]:animate-none [&_*]:transition-none"
            : "min-h-[440px] sm:min-h-[540px] [&_.rocket-field__content]:px-4 [&_.rocket-field__content]:py-6 [&_.rocket-field__content]:sm:px-10 [&_.rocket-field__content]:sm:py-12 [&_.rocket-field__title]:text-[2.25rem] [&_.rocket-field__title]:sm:text-6xl"
        }
        credit={
          <>
            Original canvas scene, MIT. Direction inspired by the Animated Rocket Shader Hero, shader by{" "}
            <a
              href="https://www.shadertoy.com/user/atzedent"
              target="_blank"
              rel="noopener noreferrer"
            >
              Matthias Hurrle
            </a>
            . No shader code or scene asset was copied.
          </>
        }
      />
    </div>
  );
}
