import sharp from "sharp";
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const outDir = fileURLToPath(new URL("../content/images-src/", import.meta.url));
mkdirSync(outDir, { recursive: true });

const gradient = (from, to, label) => `
<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#g)"/>
  <text x="60" y="1020" font-family="Georgia" font-size="48" fill="rgba(255,255,255,0.25)">${label}</text>
</svg>`;

const specs = [
  ["development", "#2b3a42", "#0f1a20", "placeholder — development"],
  ["photography", "#7a4a2b", "#2e1a10", "placeholder — photography"],
  ["nimo", "#3a2b42", "#151020", "placeholder — nimo"],
  ["portrait", "#4a4238", "#211d17", "placeholder — portrait"],
];

for (const [name, from, to, label] of specs) {
  const dest = `${outDir}${name}.jpg`;
  if (existsSync(dest)) {
    console.log(`skipped ${name}.jpg (exists)`);
    continue;
  }
  await sharp(Buffer.from(gradient(from, to, label))).jpeg({ quality: 85 }).toFile(dest);
  console.log(`wrote ${name}.jpg`);
}
