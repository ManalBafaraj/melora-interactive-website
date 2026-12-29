import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
await mkdir("docs/qa", { recursive: true });
const results = [];
const failures = [];
function check(condition, name) {
  results.push({ name, passed: Boolean(condition) });
  if (!condition) failures.push(name);
}
try {
  for (const [label, width, height] of [["desktop", 1440, 900], ["medium-desktop", 1024, 768], ["tablet", 768, 1024], ["mobile", 390, 844], ["small-mobile", 320, 640], ["landscape", 844, 390]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 960, hasTouch: width < 960 });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const externalRequests = [];
    page.on("request", request => { if (!request.url().startsWith("http://127.0.0.1:3000") && !request.url().startsWith("data:")) externalRequests.push(request.url()); });
    await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2200);
    check((await page.locator("h1").innerText()).replace(/\s+/g, " ") === "Made to Melt.", `${label}: hero title`);
    check(await page.locator("section").count() === 1, `${label}: only hero section`);
    check(await page.locator("video").count() === 0, `${label}: no placeholder media requests`);
    const metrics = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      title: document.querySelector("h1").getBoundingClientRect().toJSON(),
      header: document.querySelector("header").getBoundingClientRect().toJSON(),
      copy: document.querySelector(".hero-copy").getBoundingClientRect().toJSON(),
      background: getComputedStyle(document.querySelector("header")).backgroundColor,
      headingFont: getComputedStyle(document.querySelector("h1")).fontFamily,
      headingStyle: getComputedStyle(document.querySelector("h1")).fontStyle,
      taglineStyle: getComputedStyle(document.querySelector(".hero-tagline")).fontStyle,
    }));
    check(!metrics.overflow && metrics.title.right <= width, `${label}: no horizontal overflow`);
    check(metrics.copy.top > metrics.header.bottom, `${label}: header and content do not overlap`);
    check(metrics.headingStyle === "normal" && metrics.taglineStyle === "italic", `${label}: typography styles`);
    check(metrics.background === "rgba(36, 20, 15, 0)", `${label}: transparent initial header`);
    await page.screenshot({ path: `docs/qa/${label}.png` });
    await page.getByRole("link", { name: "Explore Flavors" }).click();
    await page.waitForTimeout(100);
    check((await page.getByRole("status").innerText()).includes("Flavors"), `${label}: explore feedback`);
    if (width < 960) {
      await page.getByRole("button", { name: "Open menu" }).click();
      check(await page.getByRole("dialog").isVisible(), `${label}: mobile menu opens`);
      check(await page.getByRole("button", { name: "Open menu" }).getAttribute("aria-expanded") === "true", `${label}: menu expanded state`);
      await page.waitForTimeout(500);
      await page.getByRole("button", { name: "Close menu" }).focus();
      await page.keyboard.press("Shift+Tab");
      check(await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Contact" }).evaluate(el => el === document.activeElement), `${label}: modal focus is trapped`);
      await page.screenshot({ path: `docs/qa/${label}-menu.png` });
      await page.keyboard.press("Escape");
      check(!await page.getByRole("dialog").isVisible(), `${label}: Escape closes menu`);
      check(await page.getByRole("button", { name: "Open menu" }).evaluate(el => el === document.activeElement), `${label}: focus restored`);
      await page.getByRole("button", { name: "Open menu" }).click();
      await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Our Story" }).click();
      check(!await page.getByRole("dialog").isVisible(), `${label}: choosing link closes menu`);
      check(await page.evaluate(() => document.body.style.overflow !== "hidden"), `${label}: scroll unlocked`);
    } else {
      const nav = page.getByRole("navigation", { name: "Main navigation" });
      check(await nav.getByRole("link").count() === 5, "desktop: five navigation links");
      await nav.getByRole("link", { name: "Our Story" }).focus();
      check(await nav.getByRole("link", { name: "Our Story" }).evaluate(el => el === document.activeElement), "desktop: keyboard focus");
    }
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(900);
    const scrolled = await page.evaluate(() => ({ background: getComputedStyle(document.querySelector("header")).backgroundColor, opacity: Number(getComputedStyle(document.querySelector(".hero-copy")).opacity) }));
    check(scrolled.background !== metrics.background, `${label}: header darkens on scroll`);
    check(scrolled.opacity < .1, `${label}: hero fades on scroll`);
    check(errors.length === 0, `${label}: no runtime errors ${errors.join(", ")}`);
    check(externalRequests.length === 0, `${label}: all resources served locally`);
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(300);
  check(await page.locator(".hero-copy").evaluate(el => getComputedStyle(el).opacity === "1"), "reduced motion: content stays visible");
  check(await page.locator(".scroll-track > span").evaluate(el => getComputedStyle(el).animationName === "none"), "reduced motion: scroll indicator static");
  await context.close();
} finally {
  await browser.close();
  await writeFile("docs/qa/results.json", JSON.stringify({ results, failures }, null, 2) + "\n");
}
console.log(JSON.stringify({ checks: results.length, failures }, null, 2));
if (failures.length) process.exitCode = 1;
