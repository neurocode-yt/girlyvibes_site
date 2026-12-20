import { useI18n } from "@/lib/i18n";
import { ArrowRight, Play } from "lucide-react";
import { Ribbon } from "./Ribbon";

export const destinations = [
  {
    id: "dressup",
    en: "Dress-Up Studio",
    ar: "استوديو الأزياء",
    href: "/games#dressup",
    enHint: "Put a look together",
    arHint: "نسّقي إطلالتكِ",
  },
  {
    id: "tamagotchi",
    en: "Coco’s Room",
    ar: "غرفة كوكو",
    href: "/games#tamagotchi",
    enHint: "Care for your bunny",
    arHint: "اعتني بأرنوبتكِ",
  },
  {
    id: "hallmark",
    en: "Greeting Cards",
    ar: "بطاقات التهنئة",
    href: "/games#hallmark",
    enHint: "Make a card for a friend",
    arHint: "صمّمي بطاقة لصديقتكِ",
  },
  {
    id: "calm",
    en: "Calm Room",
    ar: "غرفة الهدوء",
    href: "/#calm",
    enHint: "Take a breathing break",
    arHint: "خذي استراحة تنفّس",
  },
  {
    id: "room",
    en: "Dressing Room",
    ar: "غرفة الأزياء",
    href: "/games/dressing-room.html",
    enHint: "Style, dance and sing",
    arHint: "نسّقي وارقصي وغنّي",
  },
] as const;

export function Explore({
  arcade = false,
  active,
  select,
}: {
  arcade?: boolean;
  active?: string;
  select?: (key: "dressup" | "tamagotchi" | "hallmark") => void;
}) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  return (
    <div className={arcade ? "keepsakes arcade-covers" : "keepsakes"}>
      {(arcade
        ? [destinations[0], destinations[4], destinations[1], destinations[2]]
        : destinations.slice(0, 4)
      ).map((item) => {
        const content = (
          <>
            <span className="scene-cover" aria-hidden="true">
              <span className="scene-illustration" />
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
