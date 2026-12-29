import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({ headless: true, executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
await mkdir("docs/qa/flavors", { recursive: true });
const sizes = [
  [320, 640], [375, 812], [390, 844], [430, 932],
  [768, 1024], [1024, 768], [1440, 900], [1920, 1080],
];
const names = ["Dark Chocolate", "Pistachio", "Hazelnut", "Salted Caramel"];
const backgrounds = ["rgb(33, 17, 13)", "rgb(32, 36, 22)", "rgb(50, 27, 19)", "rgb(57, 35, 18)"];

try {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto("http://127.0.0.1:3000/#flavors", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator("#flavors");
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);

    const initial = await page.evaluate(() => {
      const root = document.querySelector("#flavors");
      const heading = root.querySelector("h2").getBoundingClientRect();
      const header = document.querySelector(".site-header").getBoundingClientRect();
      const product = root.querySelector(".fl-product-stage").getBoundingClientRect();
      const selector = root.querySelector(".fl-selector").getBoundingClientRect();
      const information = root.querySelector(".fl-information").getBoundingClientRect();
      const section = root.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > innerWidth + 1,
        sectionHeight: Math.round(section.height),
        headingClear: heading.top >= header.bottom - 1,
        productContained: product.top >= section.top && product.bottom <= section.bottom + 1,
        mobileOrder: innerWidth >= 768 || (product.bottom <= selector.top && selector.bottom <= information.top),
        imagesLoaded: [...root.querySelectorAll(".fl-product img")].every(image => image.complete && image.naturalWidth > 0),
        visibleImages: [...root.querySelectorAll(".fl-product")].filter(el => Number(getComputedStyle(el).opacity) > .99).length,
      };
    });
    if (initial.overflow || initial.sectionHeight < height || !initial.headingClear || !initial.productContained || !initial.mobileOrder || !initial.imagesLoaded || initial.visibleImages !== 1) {
      throw new Error(`${width}x${height} initial: ${JSON.stringify(initial)}`);
    }

    if (width === 390 || width === 1440) {
      for (let index = 0; index < names.length; index++) {
        await page.getByRole("tab", { name: names[index], exact: true }).click();
        await page.waitForTimeout(900);
        const state = await page.evaluate(() => {
          const root = document.querySelector("#flavors");
          const selected = [...root.querySelectorAll('[role="tab"]')].findIndex(tab => tab.getAttribute("aria-selected") === "true");
          const products = [...root.querySelectorAll(".fl-product")];
          const visible = products.filter(el => Number(getComputedStyle(el).opacity) > .99 && getComputedStyle(el).visibility === "visible");
          const title = root.querySelectorAll(".fl-info-panel h3")[selected]?.textContent;
          return { selected, visibleProducts: visible.length, title, background: getComputedStyle(root).backgroundColor, overflow: document.documentElement.scrollWidth > innerWidth + 1 };
        });
        if (state.selected !== index || state.visibleProducts !== 1 || state.title !== names[index] || state.background !== backgrounds[index] || state.overflow) {
          throw new Error(`${width} ${names[index]}: ${JSON.stringify(state)}`);
        }
        await section.screenshot({ path: `docs/qa/flavors/${width}-${index}.png`, animations: "disabled" });
      }
      await page.getByRole("tab", { name: "Dark Chocolate" }).click();
      await page.waitForTimeout(70);
      await page.getByRole("tab", { name: "Pistachio" }).click();
      await page.waitForTimeout(70);
      await page.getByRole("tab", { name: "Hazelnut" }).click();
      await page.waitForTimeout(70);
      await page.getByRole("tab", { name: "Salted Caramel" }).click();
      await page.waitForTimeout(900);
      const rapid = await page.evaluate(() => ({
        tab: document.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim(),
        visibleProducts: [...document.querySelectorAll(".fl-product")].filter(el => getComputedStyle(el).visibility === "visible" && Number(getComputedStyle(el).opacity) > .99).length,
      }));
      if (rapid.tab !== "Salted Caramel" || rapid.visibleProducts !== 1) throw new Error(`${width} rapid selection failed: ${JSON.stringify(rapid)}`);
    } else {
      await section.screenshot({ path: `docs/qa/flavors/${width}-default.png`, animations: "disabled" });
    }

    if (errors.length) throw new Error(`${width} runtime errors: ${errors.join("; ")}`);
    console.log(`${width}x${height}: pass`);
    await page.close();
  }

  const keyboard = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await keyboard.goto("http://127.0.0.1:3000/#flavors", { waitUntil: "networkidle" });
  await keyboard.getByRole("tab", { name: "Dark Chocolate" }).focus();
  await keyboard.keyboard.press("ArrowRight");
  if (await keyboard.getByRole("tab", { name: "Pistachio" }).getAttribute("aria-selected") !== "true") throw new Error("Keyboard selection failed");
  await keyboard.close();

  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await reduced.goto("http://127.0.0.1:3000/#flavors", { waitUntil: "networkidle" });
  await reduced.getByRole("tab", { name: "Hazelnut" }).click();
  if (await reduced.getByRole("tab", { name: "Hazelnut" }).getAttribute("aria-selected") !== "true") throw new Error("Reduced motion selection failed");
  await reduced.close();
  console.log("keyboard and reduced motion: pass");
} finally {
  await browser.close();
}
