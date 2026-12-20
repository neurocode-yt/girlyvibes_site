import { useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronRight,
  Flower2,
  Heart,
  Sparkles,
  Wifi,
  BatteryFull,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import read from "@/assets/app-preview/read-v1.webp";
import saved from "@/assets/app-preview/saved-v1.webp";
import activities from "@/assets/app-preview/activities-v1.webp";
import { ThreeDTilt } from "./ThreeDTilt";
import { Ribbon } from "./Ribbon";

const shortcuts = [
  { key: "read", art: read },
  { key: "saved", art: saved },
  { key: "activities", art: activities },
] as const;
type Screen = (typeof shortcuts)[number]["key"] | "morning" | "home";

export function HomePhone() {
  const { t, lang } = useI18n();
  const ar = lang === "ar";
  const [screen, setScreen] = useState<Screen>("home");
  const [water, setWater] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const title = ar ? "خمس عادات بسيطة بتغيّر يومكِ 🌸" : "5 small habits that change your day 🌸";
  const habits = ar
    ? [
        "افتحي الشباك وخلّي الشمس تدخل.",
        "املئي زجاجة الميّة.",
        "اختاري أغنية بتحبّيها.",
        "خدي نفس هادي.",
        "اكتبي حاجة حلوة حصلت النهارده.",
      ]
    : [
        "Open the curtains for a little sunshine.",
        "Fill your water bottle.",
        "Play a song you love.",
        "Take a slow breath.",
        "Write down one good thing about today.",
      ];
  function show(next: Screen) {
    setScreen(next);
    requestAnimationFrame(() => {
      panel.current?.scrollTo(0, 0);
      panel.current?.querySelector("button")?.focus({ preventScroll: true });
    });
  }
  const task = (
    <button
      type="button"
      className="water-task"
      aria-pressed={water}
      onClick={() => setWater(!water)}
    >
      <span aria-hidden="true">{water && <Check size={14} strokeWidth={3} />}</span>
      {t("homePreview.todoItem")}
      <span aria-hidden="true">{water ? "✨" : "💧"}</span>
    </button>
  );
  return (
    <figure className="phone-stage" aria-label={t("homePreview.caption")}>
      <div className="phone-halo" aria-hidden />
      <ThreeDTilt className="pocket-tilt" maxRotation={7} scale={1.01}>
        <div className="pocket">
          <div className="phone-glass">
            <div className="phone-status" aria-hidden dir="ltr">
              <b>9:41</b>
              <span />
              <div>
                <Wifi size={13} strokeWidth={3} />
                <BatteryFull size={18} />
              </div>
            </div>
            <div ref={panel} className="pocket-panel">
              {screen === "home" ? (
                <>
                  <div className="phone-hello">
                    <span>{t("homePreview.greeting")} 🩷</span>
                    <strong dir="ltr">Girly Vibes</strong>
                    <Ribbon />
                  </div>
                  <div className="pocket-todo">
                    <b>{t("homePreview.todo")}</b>
                    {task}
                  </div>
                  {shortcuts.map(({ key, art }) => (
                    <button
                      type="button"
                      className="phone-shortcut"
                      key={key}
                      onClick={() => show(key)}
                    >
                      <img width={52} height={52} src={art} alt="" />
                      <b>{t("homePreview." + key)}</b>
                      <ChevronRight size={15} aria-hidden />
                    </button>
                  ))}
                  <button type="button" className="pocket-routine" onClick={() => show("morning")}>
                    <span>
                      <Flower2 size={23} aria-hidden />
                      <span>
                        {t("homePreview.favorite")}
                        <b>{t("homePreview.morning")}</b>
                      </span>
                    </span>
                    <span className="task-progress" aria-hidden>
                      <i style={{ width: water ? "100%" : "50%" }} />
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <button className="phone-back" type="button" onClick={() => show("home")}>
                    <ArrowLeft size={17} aria-hidden /> {ar ? "الرئيسية" : "Home"}
                  </button>
                  <div className="phone-detail" key={screen}>
                    <img
                      src={shortcuts.find((item) => item.key === screen)?.art ?? activities}
                      alt=""
                      width={90}
                      height={90}
                    />
                    <h3>{t("homePreview." + screen)}</h3>
                    {screen === "read" && (
                      <>
                        <b>{title}</b>
                        <ol>
                          {habits.map((habit) => (
                            <li key={habit}>{habit}</li>
                          ))}
                        </ol>
                        <button
                          type="button"
                          aria-pressed={bookmarked}
                          onClick={() => setBookmarked(!bookmarked)}
                        >
                          <Bookmark
                            size={16}
                            fill={bookmarked ? "currentColor" : "none"}
                            aria-hidden
                          />
                          {bookmarked
                            ? ar
                              ? "محفوظة"
                              : "Saved"
                            : ar
                              ? "احفظي القراءة"
                              : "Save this read"}
                        </button>
                      </>
                    )}
                    {screen === "saved" && (
                      <>
                        {!bookmarked && (
                          <p>
                            {ar
                              ? "احفظي قراءة علشان تلاقيها هنا."
                              : "Bookmark a read to keep it here."}
                          </p>
                        )}
                        <button type="button" onClick={() => show("read")}>
                          {bookmarked ? title : t("homePreview.read")}
                        </button>
                      </>
                    )}
                    {screen === "morning" && (
                      <>
                        <div className="completed-step">
                          <Check size={16} aria-hidden />
                          {ar ? "افتحي الستائر" : "Open the curtains"}
                        </div>
                        {task}
                        <p role="status">
                          {water
                            ? ar
                              ? "برافو يا قمر! 🩷"
                              : "You did it! 🩷"
                            : ar
                              ? "باقي خطوة واحدة"
                              : "One little step left"}
                        </p>
                      </>
                    )}
                    {screen === "activities" && (
                      <>
                        <a href="#sticker-locker">
                          <Sparkles size={16} aria-hidden />
                          {ar ? "لوحة الملصقات" : "Sticker board"}
                        </a>
                        <a href="#calm">
                          <Heart size={16} aria-hidden />
                          {t("nav.calm")}
                        </a>
                        <a href="#play">{t("nav.games")}</a>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="phone-home-bar" aria-hidden />
          </div>
        </div>
      </ThreeDTilt>
      <div className="pocket-note" aria-hidden>
        {ar ? "جرّبيني!" : "Try me!"}
        <svg
          viewBox="0 0 84 58"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 3c-5 43 44 34 29 15C20 0 12 55 74 48m-9-11 11 11-14 7" />
        </svg>
      </div>
      <figcaption>{t("homePreview.caption")}</figcaption>
    </figure>
  );
}
