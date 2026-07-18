import sharp from "sharp";
import fg from "fast-glob";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const srcDir = fileURLToPath(new URL("../content/images-src/", import.meta.url));
const outDir = fileURLToPath(new URL("../public/images/", import.meta.url));
mkdirSync(outDir, { recursive: true });

const widths = [768, 1280, 1920];

for (const file of fg.sync("*.{jpg,jpeg,png}", { cwd: srcDir, absolute: true })) {
  const name = path.parse(file).name;
  for (const w of widths) {
    const base = sharp(file).resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: 55 }).toFile(`${outDir}${name}-${w}.avif`);
    await base.clone().webp({ quality: 72 }).toFile(`${outDir}${name}-${w}.webp`);
  }
  await sharp(file).resize({ width: 1280, withoutEnlargement: true }).jpeg({ quality: 75 }).toFile(`${outDir}${name}-1280.jpg`);
  console.log(`optimized ${name}`);
}
