import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
await mkdir("docs/qa", { recursive: true });
const checks = [];
function check(label, value) {
  checks.push({ label, passed: Boolean(value) });
}
try {
  for (const [label, width, height] of [
    ["desktop", 1440, 900], ["wide", 1280, 720], ["medium", 1024, 768],
    ["tablet", 768, 1024], ["mobile", 390, 844], ["small-mobile", 320, 640],
  ]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 761, hasTouch: width < 761 });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1300);
    const result = await page.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
      const heading = rect("#mh-heading");
      const product = rect(".mh-product");
      const header = rect(".site-header");
      const cta = rect(".mh-cta");
      const stage = rect(".mh-stage");
      const nav = document.querySelector(".desktop-nav");
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        heading: heading.toJSON(), product: product.toJSON(), header: header.toJSON(),
        cta: cta.toJSON(), stage: stage.toJSON(),
        title: document.querySelector("#mh-heading").textContent.replace(/\s+/g, " ").trim(),
        loaded: document.querySelector(".mh-product").complete && document.querySelector(".mh-product").naturalWidth > 0,
        silk: document.querySelector(".mh-stage").dataset.silk,
        canvasWidth: document.querySelector(".mh-silk").width,
        logo: document.querySelector(".brand img").getAttribute("src"),
        navVisible: getComputedStyle(nav).display !== "none",
      };
    });
    check(`${label}: title and original logo`, result.title === "Made to Melt." && result.logo.includes("melora-logo.svg"));
    check(`${label}: product loaded and fully visible`, result.loaded && result.product.left >= -2 && result.product.right <= width + 2 && result.product.top >= 0 && result.product.bottom <= height + 2);
    check(`${label}: no heading/product overlap`, result.heading.right <= result.product.left + 16 || result.heading.top >= result.product.bottom - 8);
    check(`${label}: text below navigation`, result.heading.top >= result.header.bottom - 2 && result.cta.bottom <= height);
    check(`${label}: no horizontal scroll`, !result.overflow);
    check(`${label}: live WebGL silk`, result.silk === "webgl" && result.canvasWidth > 0);
    check(`${label}: navigation breakpoint`, result.navVisible === (width >= 960));
    check(`${label}: no browser errors`, errors.length === 0);
    await page.screenshot({ path: `docs/qa/kit-${label}.png` });
    if (width === 1440) {
      const before = await page.locator(".mh-product").evaluate((el) => el.style.getPropertyValue("--mx"));
      await page.mouse.move(1200, 450);
      await page.waitForTimeout(500);
      const after = await page.locator(".mh-product").evaluate((el) => el.style.getPropertyValue("--mx"));
      check("desktop: pointer depth motion", before !== after);
    }
    await page.getByRole("link", { name: "Explore Flavors" }).click();
    check(`${label}: Explore feedback while section is pending`, (await page.getByRole("status").innerText()).includes("Flavors"));
    await page.getByRole("link", { name: "Scroll" }).click();
    check(`${label}: Story feedback while section is pending`, (await page.getByRole("status").innerText()).includes("Our Story"));
    await context.close();
  }
  const reduced = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const reducedPage = await reduced.newPage();
  await reducedPage.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
  await reducedPage.waitForTimeout(350);
  check("reduced motion: animation disabled", await reducedPage.locator(".mh-copy").evaluate((el) => getComputedStyle(el).animationName === "none"));
  await reduced.close();

  const fallback = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await fallback.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      if (kind === "webgl" || kind === "webgl2") return null;
      return getContext.call(this, kind, ...args);
    };
  });
  const fallbackPage = await fallback.newPage();
  await fallbackPage.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
  check("WebGL fallback remains visible", await fallbackPage.locator(".mh-silk-fallback").evaluate((el) => getComputedStyle(el).display !== "none"));
  await fallback.close();
} finally {
  await browser.close();
}
const failures = checks.filter((item) => !item.passed);
await writeFile("docs/qa/kit-results.json", JSON.stringify({ checks, failures }, null, 2) + "\n");
console.log(JSON.stringify({ checks: checks.length, failures }, null, 2));
if (failures.length) process.exitCode = 1;
