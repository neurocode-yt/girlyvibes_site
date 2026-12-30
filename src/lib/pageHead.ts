import { PUBLIC_SITE_URL } from "./legal";

export function pageHead(
  path: string,
  title: string,
  description: string,
  image = "/story/hello.webp",
  styles: string[] = [],
  type: "website" | "article" = "website",
) {
  const canonical = PUBLIC_SITE_URL + path;
  const cover = new URL(image, PUBLIC_SITE_URL).href;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "max-image-preview:large" },
      { property: "og:type", content: type },
      { property: "og:url", content: canonical },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:image", content: cover },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: cover },
    ],
    links: [
      { rel: "canonical", href: canonical },
      ...styles.map((href) => ({ rel: "stylesheet", href })),
    ],
  };
}

export function structuredData(data: object) {
  return { type: "application/ld+json", children: JSON.stringify(data).replaceAll("<", "\\u003c") };
}
