# MELORA — Hero replacement kit

A drop-in Next.js App Router React hero with a real continuously deforming WebGL silk surface,
a single original chocolate bar, separate ingredient cutouts, depth-based pointer motion,
subtle floating, reduced-motion support, and responsive layout.
No additional npm dependency. No video. No external images. No navbar replacement.

## Integrate in the existing project (Codex)
1. Inspect the current repository and note the existing Cinematic Hero import, navigation,
   section IDs, font variables and motion hooks. Keep the original intact until this replacement is verified.
2. Copy `src/components/sections/melora-hero/` to the same location in the Next.js project.
   Copy `public/images/hero/` into its public directory. These are optimized copies, not replacements
   of the source images.
3. Replace only the old hero instance with:
   ```tsx
   import MeloraHero from '@/components/sections/melora-hero/MeloraHero';
   // Existing navigation stays as-is and renders above the hero.
   <MeloraHero flavorsHref="#flavors" storyHref="#our-story" />
   ```
   Adapt import path and anchor IDs if the project's actual names differ.
   The preview HTML header is only a visual placeholder, not production navigation.
4. Map CSS variables `--mh-serif` and `--mh-sans` to the **already loaded** Cormorant Garamond Regular/Italic
   and Manrope fonts. Keep original approved brand logo exactly as-is. Set `--mh-nav-height` to the real
   overlay navbar height if needed. If the nav is already in normal flow, adjust top padding rather
   than adding another header.
5. Remove old hero ONLY after successful integration; remove its stale transform/GSAP triggers
   to avoid conflicting animations. Do not merge the old hero composition with this one.
   The new component owns motion via its requestAnimationFrame WebGL engine, so GSAP is not
   necessary here. The rest of the site can continue using GSAP. Do not replace the
   silk with a flat polygon or static ribbon.
6. Run TypeScript, lint and production build. Inspect the actual rendering at 1440×900, 1280×720,
   1024×768, 768×1024 and 390×844. Ensure product visible in full, title readable, nav clear,
   no horizontal scrolling; ensure Explore and Scroll lead to the real intended sections.
   Move mouse and scroll, test reduced motion, and test WebGL fallback. Do not proceed
   with other sections.

## Intent and visual fidelity
See reference/approved-hero.png. It is an art-direction reference, not a background.
The ribbon is a parametric mesh with animated folds, normals, specular illumination,
and a transparent static render fallback. Its exact shading differs from the generated
concept image; use the supplied design and adjust only after visual comparison.
The ingredient layout and product are independently composited with actual local images.
No extra text, no artificial product cards or decorative numbering.
The original header/brand and existing section links remain in the real project.

## Optional standalone preview
From the root of this extracted folder run `python -m http.server 8765` and open
http://localhost:8765/preview/. This is for visual testing, not the Next.js integration.
The preview uses local installed fonts if present; the production project must use its existing fonts.
The preview's header and links are only placeholders. Actual component is in src/.

## Verification performed in the assistant's workspace
- Both vertex and fragment shaders compiled and linked in real OpenGL ES (Mesa software),
  and mesh rendered without a GL error. The fallback image is the shader's rendered surface.
- JavaScript syntax checked with Node; image files have matching dimensions and alpha.
- Browser screenshot testing was attempted, but the Chromium executable was missing
  in that workspace. The Next.js repository itself was not attached, so TypeScript/build and
  visual browser tests must be done by Codex in the real project. Do not claim they passed yet.
