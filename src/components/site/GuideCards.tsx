import { Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronLeft, Play } from "lucide-react";
import { cover, type Guide } from "@/lib/videoGuide";
import { Ribbon } from "./Ribbon";

export function GuideTrail({ group }: { group?: string }) {
  return (
    <nav className="gv-trail" aria-label="مسار التنقّل">
      <Link to="/">الرئيسية</Link>
      <ChevronLeft size={15} aria-hidden />
      {group ? (
        <>
          <Link to="/guides">أدلّة الفيديوهات</Link>
          <ChevronLeft size={15} aria-hidden />
          <span>{group}</span>
        </>
      ) : (
        <span>أدلّة الفيديوهات</span>
      )}
    </nav>
  );
}

export function GuideCover({ guide, eager = false }: { guide: Guide; eager?: boolean }) {
  return (
    <span className="gv-cover">
      <Ribbon className="gv-cover-bow" />
      <img
        src={cover(guide)}
        alt=""
        width={480}
        height={360}
        ref={(node) => {
          if (node?.complete && !node.naturalWidth) node.hidden = true;
        }}
        onError={(event) => {
          event.currentTarget.hidden = true;
        }}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
      <span dir="ltr">
        <Play size={11} fill="currentColor" aria-hidden />
        {guide.duration}
      </span>
    </span>
  );
}

export function GuideCards({ items, featured = false }: { items: Guide[]; featured?: boolean }) {
  return (
    <div className="gv-guide-grid">
      {items.map((guide, i) => (
        <Link
          key={guide.slug}
          className="gv-guide-card"
          to="/guides/$slug"
          params={{ slug: guide.slug }}
        >
          <GuideCover guide={guide} eager={featured && i < 3} />
          <div>
            <span className="gv-kicker">{guide.group}</span>
            <h2>{guide.title}</h2>
            <p>{guide.summary}</p>
            <strong>
              اقرئي الدليل <ArrowLeft size={17} aria-hidden />
            </strong>
          </div>
        </Link>
      ))}
    </div>
  );
}
