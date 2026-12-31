// Validate both Vite's output and the exact prebuilt files sent to Vercel.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { openingPieces } from "../../public/games/room/collection.js";

const root = process.argv[2];
assert(root, "Supply the static output directory");
const pages = {
  "index.html": "Girly Vibes",
  "privacy/index.html": "Privacy Policy",
  "terms/index.html": "Terms of Use",
  "delete-account/index.html": "Delete Your Account",
  "games/index.html": "Girly Games",
  "games/petal-lane/index.html": "Petal Lane",
  "games/petal-lane/house/index.html": "Maryam House",
  "games/dress-up/studio.html": "Dress-up Studio",
  "games/dressing-room.html": "Dressing Room",
  "products/index.html": "Products",
  "vision-board/index.html": "Vision Board",
  "guides/index.html": "أدلّة فيديوهات جيرلي فايبس",
};
const guides = JSON.parse(readFileSync("src/lib/guides.json", "utf8"));
const origin = "https://girly-vibes.com";
const paths = new Set();
const titles = new Set();
const descriptions = new Set();
const links = new Map();
for (const { slug, title } of guides) {
  assert.match(slug, /^[a-z0-9-]+$/);
  const file = "guides/" + slug + "/index.html";
  assert(!pages[file], "Duplicate guide " + slug);
  pages[file] = title;
}

for (const [file, title] of Object.entries(pages)) {
  const html = readFileSync(join(root, file), "utf8");
  const path = "/" + file.replace(/(?:^|\/)index\.html$|\.html$/, "");
  paths.add(path);
  const head = html.slice(0, html.indexOf("</head>"));
  const pageTitle = head.match(/<title[^>]*>(.*?)<\/title>/is)?.[1];
  assert(pageTitle?.includes(title), "Wrong page at " + file);
  assert(!titles.has(pageTitle), "Duplicate title at " + file);
  titles.add(pageTitle);
  const desc = [...head.matchAll(/<meta name="description" content="([^"]+)"/g)];
  assert.equal(desc.length, 1, "Missing or duplicate description at " + path);
  assert(!descriptions.has(desc[0][1]), "Duplicate description at " + path);
  descriptions.add(desc[0][1]);
  assert.deepEqual(
    [...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]),
    [origin + path],
  );
  assert(!/name="robots"[^>]*noindex/i.test(head), "Marked noindex at " + path);
  links.set(
    path,
    [...html.matchAll(/<a\b[^>]*\bhref="(\/[^"?#]*)/g)].map((m) => m[1]),
  );
  if (path === "/" || path === "/games") {
    const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1] ?? "";
    assert(main.includes('href="/games/petal-lane/house?lang='), "Missing house entrance on " + path);
  }
  if (path.startsWith("/guides/")) {
    const guide = guides.find((g) => "/guides/" + g.slug === path);
    assert(html.includes('/games/petal-lane/house?start=theatre&amp;lang=ar&amp;episode=' + guide.slug),
      "Missing theatre link at " + path);
    const article = html.match(/<article\b[^>]*>(.*?)<\/article>/s)?.[1];
    const url = "https://www.youtube.com/watch?v=" + guide.id;
    assert(article?.includes('href="' + url + '"'), "Missing video at " + path);
    const seconds = (value) => value.split(":").reduce((n, part) => n * 60 + Number(part), 0);
    for (const [time, heading] of guide.sections) {
      assert(seconds(time) < seconds(guide.duration) && article.includes(heading));
      assert(article.includes('href="' + url + "&amp;t=" + seconds(time) + 's"'));
    }
    const schema = [...head.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(
      (m) => JSON.parse(m[1]),
    );
    assert(
      schema.some(
        (s) =>
          s["@type"] === "Article" && s.mainEntityOfPage === origin + path && s.isBasedOn === url,
      ),
    );
    assert(schema.some((s) => s["@type"] === "BreadcrumbList"));
  }
}
const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.deepEqual(
  urls.sort(),
  [...paths].map((path) => origin + path).sort(),
  "Sitemap must list each canonical page exactly once",
);
const discovered = new Set(["/"]);
for (const path of discovered)
  for (const href of links.get(path)) if (paths.has(href)) discovered.add(href);
assert.deepEqual(
  discovered,
  paths,
  "All sitemap pages must be reachable from the home page via HTML links",
);
for (const guide of guides) assert(links.get("/guides").includes("/guides/" + guide.slug));

// build_room_catalog embeds only this JSON object. Check its allowed source
// names and content-addressed files, then compare the entire page byte for byte.
function dressingPage(source, built) {
  const tag = '<script id="room-art" type="application/json">';
  const text = built.toString("utf8");
  const start = text.indexOf(tag);
  assert(start >= 0, "Missing room artwork manifest");
  const art = JSON.parse(text.slice(start + tag.length, text.indexOf("</script>", start)));
  assert(art && typeof art === "object" && !Array.isArray(art));
  const raw = readFileSync("public/games/dress-up/catalog.js", "utf8");
  const catalog = JSON.parse(
    raw.replace(/^\s*window\.GIRLY_VIBES_CATALOG\s*=\s*/, "").replace(/;\s*$/, ""),
  );
  const opening = new Set(openingPieces.map(({ id }) => id));
  const allowed = new Set([
    "../room/salon.png",
    ...catalog.tones.map((t) => t.preview),
    ...catalog.layers.filter((item) => opening.has(item.id)).map((item) => item.file),
  ]);
  for (const [file, path] of Object.entries(art)) {
    assert(
      allowed.has(file) &&
        typeof path === "string" &&
        /^\.\/room\/fits\/[a-f0-9]{24}\.webp$/.test(path),
      "Unexpected room artwork entry",
    );
    const bytes = readFileSync(join(root, "games", path));
    const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 24);
    assert.equal(path, "./room/fits/" + hash + ".webp", "Room artwork mismatch");
  }
  const json = JSON.stringify(art).replaceAll("<", "\\u003c");
  return Buffer.from(
    source.toString("utf8").replace(tag + "{}</script>", () => tag + json + "</script>"),
  );
}

let count = 0;
for (const file of readdirSync("public", { recursive: true })) {
  const source = join("public", file);
  if (!statSync(source).isFile()) continue;
  const built = readFileSync(join(root, file));
  let expected = readFileSync(source);
  if (file === join("games", "dressing-room.html")) expected = dressingPage(expected, built);
  assert(expected.equals(built), "Public file changed or missing: " + file);
  count++;
}
console.log("Verified " + Object.keys(pages).length + " pages and " + count + " public files.");
