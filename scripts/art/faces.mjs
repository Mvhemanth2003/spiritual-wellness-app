// Cuts the round portraits out of the finished night artwork.
import { readdir } from "node:fs/promises";
import sharp from "sharp";

for (const file of (await readdir("public/art")).filter((name) => name.endsWith("-night.webp"))) {
  const { width } = await sharp(`public/art/${file}`).metadata(), unit = width / 460;
  const crop = { left: Math.round(160 * unit), top: Math.round(102 * unit), width: Math.round(140 * unit), height: Math.round(140 * unit) };
  await sharp(`public/art/${file}`).extract(crop).resize(192, 192).webp({ quality: 84 }).toFile(`public/art/${file.replace("-night", "-face")}`);
}
