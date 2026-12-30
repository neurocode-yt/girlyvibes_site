import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, ListChecks, Play } from "lucide-react";
import { GuideCards, GuideCover, GuideTrail } from "@/components/site/GuideCards";
import { articleUrl, cover, watch, type Guide } from "@/lib/videoGuide";
import { pageHead, structuredData } from "@/lib/pageHead";
import { PUBLIC_SITE_URL } from "@/lib/legal";
import guides from "@/lib/guides.json";

function findGuide(slug: string) {
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) throw notFound();
  return guide;
}

function articleHead(g: Guide) {
  const url = articleUrl(g);
  return {
    ...pageHead(
      "/guides/" + g.slug,
      g.title + " | جيرلي فايبس",
      g.summary,
      cover(g),
      [],
      "article",
    ),
    scripts: [
      structuredData({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: g.title,
        description: g.summary,
        inLanguage: "ar",
        articleSection: g.group,
        image: cover(g),
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: "Girly Vibes", url: PUBLIC_SITE_URL + "/" },
        isBasedOn: watch(g),
      }),
      structuredData({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: PUBLIC_SITE_URL + "/" },
          {
            "@type": "ListItem",
            position: 2,
            name: "أدلّة الفيديوهات",
            item: PUBLIC_SITE_URL + "/guides",
          },
          { "@type": "ListItem", position: 3, name: g.title, item: url },
        ],
      }),
    ],
  };
}

export const Route = createFileRoute("/guides/$slug")({
  loader: ({ params }) => findGuide(params.slug),
  head: ({ loaderData }) => (loaderData ? articleHead(loaderData) : {}),
  component: GuideDetail,
});

function GuideDetail() {
  const guide = Route.useLoaderData();
  return (
    <>
      <article key={guide.slug}>
        <GuideTrail group={guide.group} />
        <header className="gv-lead">
          <div>
            <span className="gv-kicker">من فيديوهات مريم على يوتيوب</span>
            <h1>{guide.title}</h1>
            <p>{guide.intro}</p>
          </div>
          <a
            href={watch(guide)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={"شاهدي الفيديو كاملًا على يوتيوب، " + guide.title}
          >
            <GuideCover guide={guide} eager />
          </a>
        </header>
        <div className="gv-reading">
          <div className="gv-steps">
            {guide.sections.map(([time, heading, text]) => (
              <section key={time}>
                <h2>{heading}</h2>
                <p>{text}</p>
                <a
                  className="gv-moment"
                  href={watch(guide, time)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Play size={14} fill="currentColor" aria-hidden /> شاهدي هذه الفقرة من
                  <bdi dir="ltr">{time}</bdi>
                </a>
              </section>
            ))}
            <section className="gv-example">
              <h2>
                <BookOpen size={22} aria-hidden />
                جرّبي هذا المثال
              </h2>
              <p>{guide.example}</p>
            </section>
          </div>
          <aside>
            <fieldset>
              <legend>
                <ListChecks size={25} aria-hidden />
                قائمة للتجربة
              </legend>
              {guide.check.map((tip) => (
                <label key={tip}>
                  <input type="checkbox" />
                  {tip}
                </label>
              ))}
            </fieldset>
          </aside>
        </div>
        <div className="gv-watch">
          <p>هل تريدين سماع بقية أفكار مريم؟</p>
          <a href={watch(guide)} target="_blank" rel="noopener noreferrer">
            <Play size={19} fill="currentColor" aria-hidden />
            شاهدي الفيديو كاملًا على يوتيوب
          </a>
          <a href={`/games/petal-lane/house?start=theatre&lang=ar&episode=${guide.slug}`}>
            شاهدي الحلقة في مسرح مريم
          </a>
        </div>
      </article>
      <section className="gv-more">
        <div>
          <h2>اقرئي أيضًا</h2>
          <Link to="/guides">
            كل الأدلة <ArrowLeft size={18} aria-hidden />
          </Link>
        </div>
        <GuideCards items={guide.related.map(findGuide)} />
      </section>
    </>
  );
}
