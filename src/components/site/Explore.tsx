import { useI18n } from "@/lib/i18n";
import { ArrowRight, Play } from "lucide-react";
import { Drink } from "./boba/CounterArt";
import { Ribbon } from "./Ribbon";

import { destinations } from "@/lib/destinations";

export function Explore({
  arcade = false,
  active,
  select,
}: {
  arcade?: boolean;
  active?: string;
  select?: (key: "dressup" | "tamagotchi" | "hallmark" | "boba") => void;
}) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  return (
    <div className={arcade ? "keepsakes arcade-covers" : "keepsakes"}>
      {(arcade
        ? [destinations[0], destinations[4], destinations[5], destinations[1], destinations[2]]
        : destinations.slice(0, 4)
      ).map((item) => {
        const content = (
          <>
            <span className="scene-cover" aria-hidden="true">
              <span className="scene-illustration">
                {item.id === "boba" && <Drink mix={[0, 8, -1, 12, 0]} seal />}
              </span>
              <span className="play-dot">
                <Play size={18} fill="currentColor" />
              </span>
            </span>
            <span className="scene-label">
              <span>
                <strong>{item[lang]}</strong>
                <small>{ar ? item.arHint : item.enHint}</small>
              </span>
              <ArrowRight size={18} aria-hidden />
            </span>
          </>
        );
        if (arcade && select && item.id !== "room" && item.id !== "calm") {
          const id = item.id;
          return (
            <button
              key={id}
              type="button"
              className="scene-link"
              data-place={id}
              aria-pressed={active === id}
              onClick={() => select(id)}
            >
              {content}
            </button>
          );
        }
        return (
          <a
            key={item.id}
            className="scene-link"
            data-place={item.id}
            href={item.id === "room" ? item.href + "?lang=" + lang : item.href}
          >
            {content}
          </a>
        );
      })}
    </div>
  );
}

export function Discover() {
  const { lang } = useI18n();
  return (
    <section className="discover" aria-labelledby="discover-name">
      <div className="story-width">
        <div className="ribbon-divider">
          <Ribbon />
        </div>
        <h2 id="discover-name">{lang === "ar" ? "اختاري لحظتكِ" : "What’s your mood?"}</h2>
        <Explore />
      </div>
    </section>
  );
}
