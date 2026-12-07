# Add Rocket Field Hero to a project

Source: Rocket Field Hero by Kone Tshivhinda, MIT, `library/rocket-field-hero/`.
Rights: own. Copy the files, keep the MIT attribution and the inspiration credit.

## Goal

Add a full-bleed dark hero drawn on a 2D canvas with three star depth layers, eased rocket launches with tapering trails, a two-axis scrim, and real HTML content above the canvas.

## Use it when

- A dark landing hero needs subtle atmospheric motion without WebGL or shader dependencies.
- The headline, supporting copy, and actions sit in real HTML over a dark sky.
- You can pause the loop when offscreen or hidden and freeze it for reduced motion.

## Build steps

1. Copy `RocketFieldHero.tsx` and `rocket-field-hero.css` into the project.
2. Render the component with a `min-height` CSS variable (or default) and choose `headingLevel` (`h1` or `h2`) to fit the page outline.
3. Draw three depth layers of stars on the 2D canvas with per-star depth, size, twinkle phase, and a warm tint on a small share of stars.
4. Launch rockets every few seconds from the horizon near the bottom with an eased rise, a slight sideways arc, and a tapering trail that fades toward the tail. Cap the number of rockets in flight.
5. Cap the device pixel ratio at 2 and reset the canvas transform and cached gradients inside the `ResizeObserver` handler so trails do not smear or scale twice.
6. Allow clicking the sky to launch an extra rocket, but ignore clicks that land on a link, button, or form control.
7. Keep the two-axis gradient scrim behind the copy and verify contrast on narrow viewports (the veil strengthens below 700px).

## Requirements

- The canvas stays `aria-hidden`; the headline, body, actions, and credit live in HTML.
- `prefers-reduced-motion: reduce` renders one still frame with frozen trails, never starts the loop, and handles runtime preference changes.
- The animation loop pauses when the section leaves the viewport or the tab is hidden, and resumes on return.
- The hero remains readable with JavaScript disabled via its CSS radial glow.

## Do not

- Do not copy shader code or scene assets from Animated Rocket Shader Hero or from Star Nest; this is an original 2D canvas reimplementation.
- Do not trigger extra rocket launches when the user clicks interactive controls inside the hero.
- Do not forget to reset the canvas transform and cached horizon gradient on resize, or trails will smear.
- Do not remove the attribution line or the inspiration credits.

## Verify

- With JavaScript disabled, the hero still reads cleanly over its CSS glow.
- Launching rockets causes no scroll position jumps and no horizontal overflow at 390px.
- Resizing the viewport leaves crisp star and trail rendering without smearing.
- Reduced motion shows a still frame with frozen trails and stops the loop.
- Scrolling the hero offscreen pauses the animation loop.

## Attribution

Adapted from Rocket Field Hero by Kone Tshivhinda (https://github.com/konethegreat/ui-vault), MIT. Visual direction inspired by the Animated Rocket Shader Hero, shader by Matthias Hurrle (@atzedent), and Star Nest by Pablo Roman Andrioli. No shader code or assets were copied.
