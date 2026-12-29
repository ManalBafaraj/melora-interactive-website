import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("public/images/story", { recursive: true });

const assets = [
  {
    input: "assets/generated/story/melt-edge-original.png",
    output: "public/images/story/melt-edge.webp",
    extract: { left: 0, top: 0, width: 1672, height: 245 },
  },
  {
    input: "Melora image/شوكولاتة داكنة بالفستق والكسرات (1).png",
    output: "public/images/story/chocolate-pistachio.webp",
  },
];

for (const asset of assets) {
  let image = sharp(asset.input);
  if (asset.extract) image = image.extract(asset.extract);
  await image.webp({ quality: asset.output.includes("chocolate-pistachio") ? 94 : 88, alphaQuality: 100, effort: 6 }).toFile(asset.output);
  const meta = await sharp(asset.output).metadata();
  if (asset.output.includes("melt-edge") && !meta.hasAlpha) throw new Error(`Transparency lost: ${asset.output}`);
  console.log(`${asset.output}: ${meta.width}x${meta.height}, alpha ${meta.hasAlpha ? "preserved" : "absent in original"}`);
}
