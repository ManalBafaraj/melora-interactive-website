# Foundation handoff

Historical foundation-stage report. For the current navigation and hero implementation,
see `hero.md`. Local fonts and the first section have now been implemented.

The seven English section titles and future credit are stored in `src/data/site.ts`.
The homepage is deliberately limited to a plain brand heading and tagline.
No section layouts, animations, 3D scenes, external media or font downloads are implemented.

## Brand tokens

Espresso `#24140F`, Cocoa `#58321F`, Copper `#BE8550`, Cream `#F3E4CD`.
CSS variables are mapped to Tailwind color utilities in `src/app/globals.css`.

## Asset findings

All eight originals are preserved. WebP derivatives retain the original dimensions.
Total original size: 17,247,928 bytes; derivatives: 2,023,922 bytes (88.27% reduction).
The asset script verifies source SHA-256 hashes before/after and exact alpha equality.
Seven files have genuinely transparent pixels. The espresso logo is fully opaque.
Crucially, the four product images have no fully opaque pixels: the product itself
contains partial transparency, not just the edges. The light logo also contains
extensive partial transparency and a pale halo. Transparency does not imply a clean
cutout. Review against the actual design background before using any of these assets.
No attempt was made to repair or flatten alpha or remove existing backgrounds.

## Validation

- Production build succeeded with a statically rendered homepage.
- ESLint and TypeScript checks passed.
- Installation audit reported zero vulnerabilities.
- Build and dev server require permission to spawn child processes in the restricted
  agent environment; the successful build was run with that permission.
- ESLint 9 is retained for compatibility with the installed React lint plugins;
  npm marks this major as no longer supported. Reassess the lint toolchain together
  when upgrading Next.js/plugins.

Visual fidelity, responsive layouts, WebGL performance and interaction accessibility
will be evaluated when the actual sections are implemented.
