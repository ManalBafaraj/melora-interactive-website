import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const browser = await chromium.launch({ headless: true, executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" });
await mkdir("docs/qa/story", { recursive: true });

for (const [name, width, height] of [["desktop", 1440, 900], ["tablet", 820, 1180], ["mobile", 390, 844], ["mobile-narrow", 320, 640]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("http://127.0.0.1:3000", { waitUntil: "networkidle" });
  const storyTop = await page.locator("#our-story").evaluate(element => element.offsetTop);
  await page.evaluate(top => scrollTo(0, top - 300), storyTop);
  await page.waitForTimeout(650);
  const entry = await page.evaluate(() => {
    const title = document.querySelector("#os-title");
    const rect = title.getBoundingClientRect();
    return {
      headlineOnScreen: rect.top < innerHeight && rect.bottom > 0,
      headlineOpacity: getComputedStyle(title).opacity,
      compositions: document.querySelectorAll(".os-art img").length,
      photo: document.querySelector(".os-art img").getAttribute("src"),
      sceneBackgroundImage: getComputedStyle(document.querySelector(".os-scene")).backgroundImage,
    };
  });
  await page.screenshot({ path: `docs/qa/story/entry-${name}.png`, animations: "disabled" });
  await page.locator("#our-story").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1900);
  const result = await page.evaluate(() => {
    const story = document.querySelector("#our-story");
    const heading = document.querySelector("#os-title");
    const art = document.querySelector(".os-art img");
    const melt = document.querySelector(".os-melt img");
    const headingRect = heading.getBoundingClientRect();
    const artRect = art.getBoundingClientRect();
    return {
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
      heading: heading.textContent.replace(/\s+/g, " ").trim(),
      photosLoaded: art.complete && art.naturalWidth > 0 && melt.complete && melt.naturalWidth > 0,
      headingRight: Math.round(headingRect.right),
      artLeft: Math.round(artRect.left),
      sectionHeight: Math.round(story.getBoundingClientRect().height),
    };
  });
  await page.locator("#our-story").screenshot({ path: `docs/qa/story/story-${name}.png`, animations: "disabled" });
  await page.goto("http://127.0.0.1:3000/#our-story", { waitUntil: "networkidle" });
  await page.waitForTimeout(1100);
  const anchor = await page.evaluate(() => ({
    labelTop: Math.round(document.querySelector(".os-label").getBoundingClientRect().top),
    headerBottom: Math.round(document.querySelector(".site-header").getBoundingClientRect().bottom),
  }));
  await page.screenshot({ path: `docs/qa/story/anchor-${name}.png`, animations: "disabled" });
  console.log(name, JSON.stringify({ ...result, entry, anchor, errors }));
  if (result.horizontalOverflow || !result.photosLoaded || errors.length || anchor.labelTop < anchor.headerBottom || !entry.headlineOnScreen || entry.headlineOpacity !== "1" || entry.compositions !== 1 || entry.sceneBackgroundImage !== "none") process.exitCode = 1;
  await page.close();
}

const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
await reduced.goto("http://127.0.0.1:3000/#our-story", { waitUntil: "networkidle" });
const reducedVisible = await reduced.locator("#os-title").isVisible();
console.log("reduced-motion", reducedVisible ? "story heading visible" : "story heading missing");
if (!reducedVisible) process.exitCode = 1;
await reduced.close();

const noScript = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
await noScript.goto("http://127.0.0.1:3000/#our-story", { waitUntil: "load" });
const noScriptHeading = await noScript.locator("#os-title").isVisible();
console.log("javascript-disabled", noScriptHeading ? "story heading visible" : "story heading missing");
if (!noScriptHeading) process.exitCode = 1;
await noScript.close();

await browser.close();
