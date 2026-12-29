import sharp from "sharp";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const sourceDir = "Melora image";
const outputDir = "public/images/hero";
await mkdir(outputDir, { recursive: true });

const entries = [
  ["لوح شوكولاتة داكنة فاخر بقضمة.png", "dark-open", null],
  ["ألواح شوكولاتة ميلورا بثلاث نكهات.png", "pistachio-open", { left: 0, top: 0, width: 512, height: 1024 }],
  ["ألواح شوكولاتة ميلورا بثلاث نكهات.png", "hazelnut-open", { left: 512, top: 0, width: 512, height: 1024 }],
  ["ألواح شوكولاتة ميلورا بثلاث نكهات.png", "caramel-open", { left: 1024, top: 0, width: 512, height: 1024 }],
  ["عناصر شوكولاتة ومكسرات فاخرة.png", "chocolate-bite", { left: 0, top: 0, width: 530, height: 520 }],
  ["عناصر شوكولاتة ومكسرات فاخرة.png", "chocolate-shard", { left: 530, top: 0, width: 530, height: 520 }],
  ["عناصر شوكولاتة ومكسرات فاخرة.png", "chocolate-crumbs", { left: 1060, top: 0, width: 476, height: 520 }],
  ["عناصر شوكولاتة ومكسرات فاخرة.png", "pistachio", { left: 0, top: 520, width: 512, height: 504 }],
  ["عناصر شوكولاتة ومكسرات فاخرة.png", "pistachio-shell", { left: 512, top: 520, width: 512, height: 504 }],
  ["عناصر شوكولاتة ومكسرات فاخرة.png", "hazelnuts", { left: 1024, top: 520, width: 512, height: 504 }],
];
const report = [];
for (const [name, slug, region] of entries) {
  const source = path.join(sourceDir, name);
  const before = createHash("sha256").update(await readFile(source)).digest("hex");
  const output = path.join(outputDir, `${slug}.webp`);
  let pipeline = sharp(source);
  if (region) pipeline = pipeline.extract(region);
  await pipeline.webp({ quality: 88, alphaQuality: 100, effort: 5 }).toFile(output);
  const meta = await sharp(output).metadata();
  const after = createHash("sha256").update(await readFile(source)).digest("hex");
  if (before !== after || !meta.hasAlpha) throw new Error(`Asset integrity failed: ${name}`);
  report.push({ source, output, region, width: meta.width, height: meta.height, sourceSha256: before, sourceUnchanged: true, hasAlpha: meta.hasAlpha });
}
await writeFile("docs/hero-asset-audit.json", JSON.stringify(report, null, 2) + "\n");
console.table(report.map(({ output, width, height }) => ({ output, width, height })));

// Keep the new gift collection available for later sections without placing it in the hero.
const giftSource = path.join(sourceDir, "علبة MELORA الفاخرة بأربع ألواح شوكولاتة.png");
const giftOutput = "public/images/gifting/gift-box-four-bars.webp";
const giftBefore = createHash("sha256").update(await readFile(giftSource)).digest("hex");
await sharp(giftSource).webp({ quality: 88, alphaQuality: 100, effort: 5 }).toFile(giftOutput);
const giftMeta = await sharp(giftOutput).metadata();
const giftAfter = createHash("sha256").update(await readFile(giftSource)).digest("hex");
if (giftBefore !== giftAfter) throw new Error("Gift source changed unexpectedly");
console.log({ giftOutput, width: giftMeta.width, height: giftMeta.height, hasAlpha: giftMeta.hasAlpha, sourceUnchanged: true });
