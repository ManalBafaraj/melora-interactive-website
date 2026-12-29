<p align="center">
  <img src="public/images/brand/melora-logo.svg" alt="MELORA — Made to Melt" width="420">
</p>

# MELORA — صُنعت لتذوب

**تجربة تفاعلية فاخرة لعشاق الشوكولاتة** · مشروع تجارة إلكترونية مفاهيمي ضمن ملف أعمال منال بافراج.

> **المعاينة المباشرة:** https://melora-interactive-website.vercel.app

## نبذة

MELORA علامة شوكولاتة فاخرة افتراضية صُممت كتجربة رقمية تحريرية وتفاعلية. تجمع بين صور المنتجات السينمائية، والسرد المرتبط بالتمرير، واستكشاف النكهات، ومعاينة علب الهدايا، وحقيبة تسوق تجريبية. الدفع والتواصل للعرض فقط؛ لا تُنفذ طلبات أو مدفوعات ولا تُرسل رسائل.

## المزايا

- تنقل متجاوب وقائمة جوال وحقيبة تعرض عدد المنتجات.
- هيرو سينمائي بطبقات صور وعمق مرتبط بالمؤشر وتأثير حرير WebGL مع بديل صوري محلي.
- قسم قصة تحريري بصور شوكولاتة وحركة مرتبطة بالتمرير.
- أربع نكهات تفاعلية مع لوحة المفاتيح وانتقالات GSAP وإضاءة خاصة.
- حركة درج علبة التذوق مع التمرير وصورة القهوة ودعم تقليل الحركة.
- متجر لألواح الشوكولاتة وعلب الهدايا والتذوق مع وظائف السلة والحفظ المحلي.
- نموذج تواصل يتحقق من المدخلات محليًا.

## الهوية البصرية

- **العلامة:** MELORA · **العبارة:** Made to Melt.
- **الفكرة:** لحظة حسية هادئة حول الشوكولاتة الفاخرة والتقديم المتقن.
- **التوجه:** إسبريسو عميق، ولمسات نحاسية، وخط عاجي، وصور واقعية وحركة رصينة.
- **الشعار:** حروف عاجية مع لمسة نحاسية ذهبية خفيفة على انحناءة حرف M.
- **الألوان:** Espresso `#24140F`، Cocoa `#58321F`، Copper `#BE8550`، Cream `#F3E4CD`. ألوان النكهات: `#21110D` و`#202416` و`#321B13` و`#392312`.
- **الخطوط:** Cormorant Garamond Regular للعناوين وItalic لبعض الروابط والعبارات، وManrope للنصوص والواجهة. الخطوط محلية.
- **التغليف:** صور العلامة الأصلية لأربع نكهات وعلبتي 16 قطعة و4 قطع.
- **الصور:** أصول محلية للشوكولاتة والمكونات والتغليف والقهوة.
- **الحركة:** تخدم السرد واكتشاف المنتجات وتراعي تقليل الحركة.

## التقنيات والتجاوب

يستخدم المشروع Next.js 16 وReact 19 وTypeScript 6 وTailwind CSS 4 وGSAP وScrollTrigger و`@gsap/react`. مكتبة Motion for React مثبتة لكن الأقسام الحالية تعتمد غالبًا على GSAP. تُستخدم Sharp لتجهيز الصور.

يوجد WebGL مخصص في الهيرو. لا يستخدم المشروع Three.js أو React Three Fiber. درج علبة التذوق مبني بصور HTML وأقنعة CSS وتحويلات GSAP، وليس بمحرك ثلاثي الأبعاد. لا يوجد فيديو خلفية. تتكيف الواجهة مع الكمبيوتر والتابلت والجوال وتحافظ الصور على نسب التغليف.

## البنية والتشغيل

```text
src/app/                         صفحات App Router والهوية
src/components/layout/           الصفحة والتنقل
src/components/sections/         أقسام الموقع
src/data/                        بيانات الموقع والمنتجات
public/fonts/                    الخطوط
public/images/                   الصور
scripts/                         تجهيز الأصول وفحوص محلية
docs/                            التوثيق ولقطات QA
Melora image/                    مصادر الصور الأصلية
```

المتطلبات: Node.js 22 أو أحدث وnpm.

```bash
npm ci
npm run dev
```

افتح http://127.0.0.1:3000. للفحوص شغّل `npm run lint` و`npm run typecheck` و`npm run build`.

## حقوق المشروع

**تصميم وتطوير منال بافرج (diff by Manal)**  
[GitHub: ManalBafaraj](https://github.com/ManalBafaraj) · [Portfolio](https://portfoliosite-ashen-psi.vercel.app/)\n\n---\n\n# MELORA — Made to Melt.

**An interactive luxury chocolate experience** · A conceptual e-commerce portfolio project by Manal Bafaraj.

[GitHub: ManalBafaraj](https://github.com/ManalBafaraj) · [Portfolio](https://portfoliosite-ashen-psi.vercel.app/)

> **Live demo:** https://melora-interactive-website.vercel.app

## Overview

MELORA is a fictional luxury chocolatier presented through an editorial, interactive website. It combines cinematic product imagery, scroll-led storytelling, flavor exploration, gift packaging previews, and a demonstration shopping bag. Checkout and contact submission are demonstrations only: no orders, payments, or messages are sent.

## Screenshots

| Desktop | Mobile |
| --- | --- |
| ![MELORA desktop](docs/qa/kit-desktop.png) | ![MELORA mobile](docs/qa/kit-mobile-375.png) |

## Features

- Responsive navigation, mobile dialog menu, bag icon, and live item count.
- Cinematic hero with layered product cutouts, pointer depth, and custom WebGL silk with a local fallback.
- Editorial Our Story scene with chocolate imagery and scroll-linked reveal.
- Four flavor states with keyboard selection, GSAP transitions, and flavor lighting.
- Experience scene with a scroll-scrubbed Tasting Box drawer, coffee image, and reduced-motion support.
- Shop with four chocolate bars, gift and tasting boxes, previews, cart quantity/removal, subtotal, localStorage persistence, and demo checkout.
- Contact form with local validation and demo status.

## Technology

- Next.js 16 App Router, React 19, TypeScript 6
- Tailwind CSS 4 and project CSS
- GSAP 3, ScrollTrigger, and `@gsap/react`
- Motion for React is installed; current sections primarily use GSAP.
- Sharp powers local asset preparation.

The hero uses custom WebGL in `hero-motion.js`. **Three.js and React Three Fiber are not used.** Experience uses HTML images, CSS clipping, and GSAP transforms, not a 3D engine. There is no video background.

## Visual Identity

- **Brand:** MELORA · **Tagline:** Made to Melt.
- **Concept:** A calm, sensory pause built around fine chocolate, considered presentation, and small moments of indulgence.
- **Direction:** Deep espresso, warm copper, cream typography, realistic product photography, and restrained motion.
- **Logo:** Ivory MELORA wordmark with a subtle copper-gold accent on the curved stroke of M.
- **Palette:** Espresso `#24140F`, Cocoa `#58321F`, Copper `#BE8550`, Cream `#F3E4CD`. Flavor scenes also use `#21110D`, `#202416`, `#321B13`, and `#392312`.
- **Typography:** Cormorant Garamond regular for headings, italic for selected links and phrases, and Manrope for descriptions and interface text. Fonts are local.
- **Packaging:** Original artwork for four chocolate bars, the 16-piece Gift Collection, and four-piece Tasting Box.
- **Imagery:** Locally served chocolate, ingredient, packaging, and coffee assets; no remote placeholders.
- **Motion:** Supports storytelling with measured timing and `prefers-reduced-motion`.

## Responsive design

Layouts adapt to desktop, tablet, and mobile with dedicated mobile navigation and stacked gift products. Product imagery preserves package proportions. Motion responds to reduced-motion preferences.

## Structure

```text
src/app/                         App Router, layout, global tokens
src/components/layout/           Landing page and navigation
src/components/sections/         Hero, story, flavors, experience, shop, contact
src/data/                        Site and product data
public/fonts/                    Local brand fonts
public/images/                   Brand, chocolate, package, coffee assets
scripts/                         Asset preparation and QA scripts
docs/                            Project notes and QA screenshots
Melora image/                    Preserved original image sources
```

## Local setup

Requirements: Node.js 22+ and npm.

```bash
npm ci
npm run dev
```

Open http://127.0.0.1:3000.

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

## Credit

**Designed & Developed by Manal Bafaraj (diff by Manal)**  
GitHub: [ManalBafaraj](https://github.com/ManalBafaraj) · Portfolio: [portfoliosite-ashen-psi.vercel.app](https://portfoliosite-ashen-psi.vercel.app/)

---\n
