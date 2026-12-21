import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Editor } from "@/components/vision/Editor";
import css from "./-vision.css?url";

export const Route = createFileRoute("/vision-board")({
  head: () => ({
    meta: [
      { title: "Vision Board Maker | Girly Vibes" },
      {
        name: "description",
        content:
          "Create a vision board with your own photos, personal goals, colorful notes and stickers. Save a private draft in your browser or download your collage.",
      },
    ],
    links: [
      { rel: "stylesheet", href: css },
      { rel: "canonical", href: "https://girly-vibes.com/vision-board" },
    ],
  }),
  component: () => (
    <>
      <Header />
      <Editor />
    </>
  ),
});
