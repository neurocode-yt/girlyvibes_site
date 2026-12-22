import { useEffect, useRef, useState } from "react";
import {
  BookHeart,
  ChefHat,
  Dices,
  Maximize,
  Minimize,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { usePookies } from "@/lib/pookies";
import { PookieCoin } from "../Pookies";
import { useSounds } from "../boba/sounds";
import { names, sheets, type Dish } from "./recipes";
import { fresh, readBook, takeTurn, toggleSound, type Cookbook } from "./progress";
import { Sprite } from "./Food";
import { Cooking, Rating } from "./Cooking";
import "./kitchen.css";
import "./responsive.css";

function RecipeBook({
  ar,
  book,
  open,
}: {
  ar: boolean;
  book: Cookbook;
  open: (dish: Dish) => void;
}) {
  const completed = sheets.treats.filter((id) => book.pages[id]?.best).length;
  function surprise() {
    const remaining = sheets.treats.filter((id) => !book.pages[id]?.best);
    const choices = remaining.length ? remaining : sheets.treats;
    open(choices[Math.floor(Math.random() * choices.length)]);
  }
  return (
    <>
      <div className="mk-welcome">
        <strong>{ar ? "ماذا نطبخ اليوم؟" : "What shall we make?"}</strong>
        <button type="button" className="mk-primary" onClick={surprise}>
          <Dices aria-hidden />
          {ar ? "اختاري لي" : "Surprise me"}
        </button>
      </div>
      <section className="mk-book" aria-labelledby="mk-recipes">
        <span className="mk-rings" aria-hidden="true" />
        <div className="mk-title">
          <h3 id="mk-recipes">{ar ? "دفتر وصفاتي" : "Recipe book"}</h3>
          <span className="mk-done" aria-label={ar ? "وصفات مكتملة" : "Recipes completed"}>
            <ChefHat aria-hidden />
            <bdi>
              {completed} / {sheets.treats.length}
            </bdi>
          </span>
        </div>
        <div className="mk-recipes">
          {sheets.treats.map((id) => {
            const page = book.pages[id];
            const resume = page && !page.served && (page.stage || page.count || page.wrong);
            return (
              <button
                key={id}
                type="button"
                className="mk-recipe"
                data-recipe={id}
                onClick={() => open(id)}
              >
                <span className="mk-food">
                  <Sprite name={id} />
                  {!!page?.best && <Rating ar={ar} value={page.best} />}
                  {!!resume && (
                    <span className="mk-resume">
                      <Play fill="currentColor" aria-hidden size={15} />
                      <span className="sr-only">{ar ? "تابعي" : "Resume"}</span>
                    </span>
                  )}
                </span>
                <span>{names[id][ar ? 1 : 0]}</span>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}

export default function Kitchen({ ar }: { ar: boolean }) {
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const wallet = usePookies();
  const book = readBook(wallet.kitchen);
  const audio = useSounds(ar, book.muted);
  const [dish, setDish] = useState<Dish>();
  const [expanded, setExpanded] = useState(false);
  const host = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const lastDish = useRef<Dish>(undefined);
  const round = dish ? (book.pages[dish] ?? fresh) : fresh;

  useEffect(() => {
    // Fetch the work sprites while the player is choosing a dish.
    for (const name of ["pantry", "savory", "prep", "tools"]) {
      const image = new Image();
      image.fetchPriority = "low";
      image.src = "/games/kitchen/" + name + ".webp";
    }
    function sync() {
      setExpanded(document.fullscreenElement === host.current);
    }
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) setExpanded(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("keydown", escape);
      document.body.style.overflow = previous;
    };
  }, [expanded]);
  function full() {
    if (expanded) {
      if (document.fullscreenElement === host.current)
        void document.exitFullscreen().catch(() => setExpanded(false));
      else setExpanded(false);
    } else {
      setExpanded(true);
      // iOS can use the fixed, viewport-sized scene when native fullscreen is unavailable.
      if (document.fullscreenEnabled) void host.current?.requestFullscreen?.().catch(() => {});
    }
  }
  function back() {
    audio.stopVoice();
    audio.sound("tap");
    setDish(undefined);
    requestAnimationFrame(() =>
      scene.current
        ?.querySelector<HTMLButtonElement>('[data-recipe="' + lastDish.current + '"]')
        ?.focus({ preventScroll: true }),
    );
  }
  async function open(id: Dish) {
    audio.sound("tap");
    const saved = book.pages[id];
    if (saved?.served) await takeTurn(id, saved.revision, { type: "restart" });
    lastDish.current = id;
    setDish(id);
    requestAnimationFrame(() => scene.current?.focus({ preventScroll: true }));
  }
  const fullText = expanded
    ? t("Exit full screen", "تصغير الشاشة")
    : t("Full screen", "ملء الشاشة");
  const muteText = book.muted ? t("Turn on sounds", "تشغيل الصوت") : t("Mute sounds", "كتم الصوت");
  const lang = ar ? "ar" : "en";
  return (
    <section
      className={"mk-game" + (expanded ? " mk-full" : "")}
      dir={ar ? "rtl" : "ltr"}
      lang={lang}
      ref={host}
      aria-label={t("Maryam’s Kitchen", "مطبخ مريم")}
    >
      <div className="mk-frame">
        <div
          className="mk-scene"
          data-view={dish ? "cook" : "book"}
          ref={scene}
          tabIndex={-1}
          aria-label={dish ? names[dish][ar ? 1 : 0] : undefined}
        >
          <div className="mk-room" aria-hidden="true" />
          <div className="mk-host" data-cheer={round.served}>
            <img
              alt={t("Chef Maryam", "الشيف مريم")}
              src="/games/kitchen/maryam.webp"
              width={768}
              height={1024}
              draggable={false}
            />
          </div>
          <div className="mk-hud">
            {dish && (
              <button
                className="mk-round mk-back"
                type="button"
                onClick={back}
                title={t("Recipe book", "دفتر الوصفات")}
                aria-label={t("Recipe book", "دفتر الوصفات")}
              >
                <BookHeart aria-hidden />
              </button>
            )}
            <span
              className="mk-bank"
              title={wallet.balance.toLocaleString(lang) + t(" Pookies", " بوكيز")}
            >
              <PookieCoin />
              <bdi>
                {wallet.balance.toLocaleString(
                  lang,
                  wallet.balance >= 10000 ? { notation: "compact", maximumFractionDigits: 1 } : {},
                )}
              </bdi>
              <span className="sr-only">{t("Pookies", "بوكيز")}</span>
            </span>
            <button
              type="button"
              className="mk-round"
              data-action="sound"
              aria-label={muteText}
              title={muteText}
              onClick={() => void toggleSound()}
            >
              {book.muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
            </button>
            <button
              type="button"
              className="mk-round"
              data-action="fullscreen"
              aria-label={fullText}
              title={fullText}
              onClick={full}
            >
              {expanded ? <Minimize aria-hidden /> : <Maximize aria-hidden />}
            </button>
          </div>
          {dish ? (
            <Cooking ar={ar} dish={dish} round={round} audio={audio} back={back} />
          ) : (
            <RecipeBook ar={ar} book={book} open={open} />
          )}
          {wallet.temporary && (
            <span className="mk-temporary">{t("This visit only", "لهذه الزيارة فقط")}</span>
          )}
        </div>
      </div>
    </section>
  );
}
