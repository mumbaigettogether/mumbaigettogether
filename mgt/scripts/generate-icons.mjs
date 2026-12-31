// Run from the project root after changing the MGT emblem.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const logo = await readFile("public/logo/mgt_logo.svg", "utf8");
const icon = async (size, apple = false) => {
  const frame = '<rect width="150" height="150" rx="' + (apple ? 0 : 34) + '" fill="#0d0d0d"/>';
  const svg = logo.replace("<defs>", frame + "<defs>");
  return sharp(Buffer.from(svg), { density: 288 }).resize(size, size).png().toBuffer();
};

await writeFile("src/app/icon.png", await icon(192));
await writeFile("src/app/apple-icon.png", await icon(180, true));

// ICO directory entries point to PNGs at native browser and high-DPI sizes.
const sizes = [16, 32, 48, 64];
const images = await Promise.all(sizes.map(size => icon(size)));
const directory = Buffer.alloc(6 + 16 * images.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(images.length, 4);
let offset = directory.length;
images.forEach((png, i) => {
  const pos = 6 + i * 16;
  directory[pos] = directory[pos + 1] = sizes[i];
  directory.writeUInt16LE(1, pos + 4);
  directory.writeUInt16LE(32, pos + 6);
  directory.writeUInt32LE(png.length, pos + 8);
  directory.writeUInt32LE(offset, pos + 12);
  offset += png.length;
});
await writeFile("src/app/favicon.ico", Buffer.concat([directory, ...images]));
