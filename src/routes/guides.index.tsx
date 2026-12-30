import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Ribbon } from "@/components/site/Ribbon";
import { GuideCards, GuideTrail } from "@/components/site/GuideCards";
import { articleUrl, cover } from "@/lib/videoGuide";
import guides from "@/lib/guides.json";
import { pageHead, structuredData } from "@/lib/pageHead";

const heading = "أدلّة فيديوهات جيرلي فايبس";
const summary =
  "اقرئي تفاصيل أدوات المدرسة وطرق المذاكرة وروتين العطلة. في كل دليل أمثلة وقائمة للتجربة وروابط تأخذكِ إلى اللحظة التي تهمّكِ في فيديو مريم.";
export const Route = createFileRoute("/guides/")({
  head: () => ({
    ...pageHead("/guides", heading + " | الدراسة والروتين اليومي", summary, cover(guides[0])),
    scripts: [
      structuredData({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: heading,
        itemListElement: guides.map((g, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: articleUrl(g),
          name: g.title,
        })),
      }),
    ],
  }),
  component: GuideLibrary,
});

const topics = ["الكل", ...new Set(guides.map((g) => g.group))];

function GuideLibrary() {
  const [topic, setTopic] = useState(topics[0]);
  const items = guides.filter((g) => topic === topics[0] || topic === g.group);
  return (
    <>
      <GuideTrail />
      <header className="gv-library-intro">
        <Ribbon />
        <h1>{heading}</h1>
        <p>{summary}</p>
        <a className="gv-moment" href="/games/petal-lane/house?start=theatre&lang=ar">
          شاهدي الحلقات في مسرح الفوانيس
        </a>
      </header>
      <div className="gv-topics" role="group" aria-label="اختاري الموضوع">
        {topics.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === topic}
            onClick={() => setTopic(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <span className="sr-only" role="status">
        عدد الأدلة المعروضة {items.length}
      </span>
      <GuideCards items={items} featured />
    </>
  );
}
