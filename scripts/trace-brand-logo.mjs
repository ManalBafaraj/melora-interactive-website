import sharp from "sharp";
import { writeFile } from "node:fs/promises";

// Trace the supplied brand board, not a replacement font. Never write to the reference.
const reference = process.argv[2];
if (!reference) throw new Error("Usage: node scripts/trace-brand-logo.mjs <brand-board.png>");
const left = 88, top = 53, width = 660, height = 108;
const { data, info } = await sharp(reference).extract({ left, top, width, height }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const luminance = (x, y) => {
  const i = (y * width + x) * info.channels;
  return data[i] * .2126 + data[i + 1] * .7152 + data[i + 2] * .0722;
};
const threshold = 50;
const segments = [];
const cases = {
  1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]],
  5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]],
  8: [[2, 3]], 9: [[2, 0]], 10: [[0, 1], [2, 3]],
  11: [[2, 1]], 12: [[1, 3]], 13: [[1, 0]], 14: [[0, 3]],
};
for (let y = 0; y < height - 1; y++) {
  for (let x = 0; x < width - 1; x++) {
    const points = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
    const values = points.map(([px, py]) => luminance(px, py));
    const index = values.reduce((mask, v, i) => mask | (v >= threshold ? 1 << i : 0), 0);
    const edgePoint = edge => {
      const a = edge, b = (edge + 1) % 4;
      const t = (threshold - values[a]) / (values[b] - values[a]);
      return points[a].map((v, i) => Number((v + t * (points[b][i] - v)).toFixed(4)));
    };
    for (const [a, b] of cases[index] ?? []) segments.push([edgePoint(a), edgePoint(b)]);
  }
}
const key = point => point.join(",");
const adjacency = new Map();
segments.forEach((segment, index) => segment.forEach(point => {
  const k = key(point);
  adjacency.set(k, [...(adjacency.get(k) ?? []), index]);
}));
const visited = new Set();
const contours = [];
for (let index = 0; index < segments.length; index++) {
  if (visited.has(index)) continue;
  const contour = [segments[index][0]];
  let current = index;
  while (!visited.has(current)) {
    visited.add(current);
    const segment = segments[current];
    const point = key(segment[0]) === key(contour.at(-1)) ? segment[1] : segment[0];
    contour.push(point);
    const next = (adjacency.get(key(point)) ?? []).find(candidate => !visited.has(candidate));
    if (next === undefined) break;
    current = next;
  }
  if (contour.length > 12) contours.push(contour);
}
function simplify(points, tolerance = .16) {
  if (points.length < 3) return points;
  const a = points[0], b = points.at(-1);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  let max = 0, index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const t = Math.max(0, Math.min(1, ((points[i][0] - a[0]) * dx + (points[i][1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    const distance = Math.hypot(points[i][0] - a[0] - t * dx, points[i][1] - a[1] - t * dy);
    if (distance > max) { max = distance; index = i; }
  }
  return max > tolerance ? [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)] : [a, b];
}
const paths = contours.filter(points => {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) > 30;
}).map(points => {
  const half = Math.floor(points.length / 2);
  const simplified = [...simplify(points.slice(0, half + 1)).slice(0, -1), ...simplify(points.slice(half))];
  return `M${simplified.map(point => point.map(v => Number(v.toFixed(2))).join(" ")).join("L")}Z`;
});
const silhouette = paths.join("");
const mOutline = paths[1];
// The ribbon follows the original M's upper curved stroke. The silhouette clip
// preserves its traced outer edge; this overlay cannot reach the other letters.
const ribbon = "M15 0 H139 V12 C124 35 107 69 89 81 C77 90 65 81 57 66 C45 43 34 13 24 7 L15 5 Z";
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="none">
  <title>MELORA</title>
  <defs>
    <linearGradient id="m-copper" x1="30" y1="5" x2="87" y2="83" gradientUnits="userSpaceOnUse">
      <stop stop-color="#F0C99B"/>
      <stop offset=".28" stop-color="#D8A36F"/>
      <stop offset=".52" stop-color="#BE8550"/>
      <stop offset=".7" stop-color="#E2B486"/>
      <stop offset="1" stop-color="#AB713F"/>
    </linearGradient>
    <clipPath id="m-upper-letterform"><path d="${mOutline}"/></clipPath>
  </defs>
  <path fill="#F3E4CD" fill-rule="evenodd" d="${silhouette}"/>
  <path id="m-curved-stroke" fill="url(#m-copper)" clip-path="url(#m-upper-letterform)" d="${ribbon}"/>
</svg>
`;
await writeFile("public/images/brand/melora-logo.svg", svg);
console.log(`Traced ${contours.length} contours into transparent SVG (${svg.length} characters).`);
