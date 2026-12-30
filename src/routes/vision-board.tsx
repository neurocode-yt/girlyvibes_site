import { pageHead } from "@/lib/pageHead";
import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Editor } from "@/components/vision/Editor";
import css from "./-vision.css?url";

export const Route = createFileRoute("/vision-board")({
  head: () =>
    pageHead(
      "/vision-board",
      "صمّمي لوحة أحلامكِ بالصور والملصقات | Vision Board | Girly Vibes",
      "اصنعي لوحة أهدافكِ من صوركِ وملصقاتكِ وملاحظاتكِ. رتّبي التصميم واحفظي مسودة خاصة على جهازكِ أو نزّلي اللوحة كصورة.",
      "/vision/inspiration.webp",
      [css],
    ),
  component: () => (
    <>
      <Header />
      <Editor />
    </>
  ),
});
