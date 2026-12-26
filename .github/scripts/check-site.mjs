// Validate both Vite's output and the exact prebuilt files sent to Vercel.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const root = process.argv[2];
assert(root, "Supply the static output directory");
const pages = {
  "index.html": "Girly Vibes",
  "privacy/index.html": "Privacy Policy",
  "terms/index.html": "Terms of Use",
  "delete-account/index.html": "Delete Your Account",
  "games/index.html": "Girly Games",
  "games/petal-lane/index.html": "Petal Lane",
  "games/dress-up/studio.html": "Dress-up Studio",
  "games/dressing-room.html": "Dressing Room",
  "products/index.html": "Products",
  "vision-board/index.html": "Vision Board",
};

for (const [file, title] of Object.entries(pages)) {
  const html = readFileSync(join(root, file), "utf8");
  assert(html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1].includes(title), "Wrong page at " + file);
}

let count = 0;
for (const file of readdirSync("public", { recursive: true })) {
  const source = join("public", file);
  if (!statSync(source).isFile()) continue;
  const built = join(root, file);
  assert(readFileSync(source).equals(readFileSync(built)), "Public file changed or missing: " + file);
  count++;
}
console.log("Verified " + Object.keys(pages).length + " pages and " + count + " public files.");
