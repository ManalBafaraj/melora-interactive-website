# Navigation and cinematic hero

Scope: navigation and hero only. No other sections or shop behavior are implemented.

## Design

- Transparent MELORA SVG traced from the supplied brand board. Ivory letterforms
  use `#F3E4CD`; only the upper curved M stroke receives a copper/gold gradient.
  The lower M flourish is excluded from the gradient clip. Original raster assets
  are unchanged. The SVG replaces the earlier image crop and blend mode.
- Cormorant Garamond 400 regular for the heading and italic for navigation and tagline.
- Manrope 400 for UI labels. WOFF2 files are self-hosted through Next.js local fonts.
- Transparent fixed header, with GSAP ScrollTrigger interpolating to Espresso on scroll.
- Asymmetric bottom-left composition with a plain Espresso background.
- GSAP reveal and scroll fade, with reduced-motion preferences respected.
- A 32svh scroll interval previews the fade before later sections exist.
- Native modal mobile menu, trapped focus, Escape/close controls, restored focus and scroll lock.
- Navigation and shopping bag currently announce coming-soon status for unbuilt destinations.

## Browser checks

`node scripts/check-hero.mjs` uses the locally installed Chrome in headless mode.
Viewports: 1440×900, 390×844, 320×640 and 844×390, plus reduced-motion mode.
It checks overflow, content placement, transparency on load, scroll fade and header,
mobile menu keyboard behavior, focus trap/restoration, link feedback and runtime errors.
Screenshots and machine-readable results are in `docs/qa`.
Mobile tests emulate viewport/touch in desktop Chrome; they are not physical-device
or Safari tests.
