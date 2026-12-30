import guides from "@/lib/guides.json";
import { PUBLIC_SITE_URL } from "@/lib/legal";

export type Guide = (typeof guides)[number];

export const articleUrl = (g: Guide) => PUBLIC_SITE_URL + "/guides/" + g.slug;
export const cover = (g: Guide) => "https://i.ytimg.com/vi/" + g.id + "/hqdefault.jpg";
export const watch = (g: Guide, timestamp?: string) => {
  const url = "https://www.youtube.com/watch?v=" + g.id;
  if (!timestamp) return url;
  const [minutes, seconds] = timestamp.split(":").map(Number);
  return url + "&t=" + (minutes * 60 + seconds) + "s";
};
