import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const source = path.resolve("public/images/gifting/tasting-box-open.png");
if (!fs.existsSync(source)) throw new Error(`Missing copied source: ${source}`);
const metadata = await sharp(source).metadata();
if (!metadata.width || !metadata.height || !metadata.hasAlpha) throw new Error("Tasting box source must have dimensions and transparency.");
const width = metadata.width;
const height = metadata.height;
const masks = [
  ["tasting-box-sleeve.webp", "318,7 1132,254 902,752 29,590 29,357"],
  ["tasting-box-drawer.webp", "1128,254 1640,504 1648,680 1458,896 902,752"],
];
for (const [filename, points] of masks) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><polygon fill="white" points="${points}"/></svg>`;
  await sharp(source).composite([{ input: Buffer.from(svg), blend: "dest-in" }]).webp({ quality: 94, alphaQuality: 100 }).toFile(path.resolve("public/images/gifting", filename));
}
console.log(`Created both transparent layers at ${width}×${height}.`);
