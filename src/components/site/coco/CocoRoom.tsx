import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Moon,
  Sun,
  Heart,
  Volume2,
  VolumeX,
  Zap,
  Sparkles,
} from "lucide-react";
import { Bunny } from "./Bunny";
import { PookieCoin } from "../Pookies";
import { Activities, Sticker, type Panel } from "./Activities";
import type { CocoGame } from "./useCoco";

export function CocoRoom({ game, ar }: { game: CocoGame; ar: boolean }) {
  const [panel, setPanel] = useState<Panel>();
  const [dark, setDark] = useState<boolean>();
  const [expanded, setExpanded] = useState(false);
  const [view, setView] = useState(50);
  const [cropped, setCropped] = useState(false);
  const touch = useRef<number | null>(null);
  const [position, setPosition] = useState(50);
  const [hopping, setHopping] = useState(false);
  const [message, setMessage] = useState("");
  const wish = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const room = useRef<HTMLDivElement>(null);
  const bunny = useRef<HTMLButtonElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const { mood } = game;
  const asleep = mood === "sleeping";
  const night = asleep || dark;
  const text = (en: string, arabic: string) => (ar ? arabic : en);
  const timeLabel = night ? text("Sunrise", "شروق الشمس") : text("Moonlight", "ضوء القمر");
  const sleepLabel = asleep ? text("Wake up", "استيقاظ") : text("Sleep", "نوم");
  const actions = [
    mood === "petting" || mood === "giggling" ? text("Tickle!", "دغدغيها") : text("Pet", "ربّتي"),
    text("Feed", "إطعام"),
    sleepLabel,
    text("Play", "لعب"),
    text("Shop", "المتجر"),
    text("My bag", "حقيبتي"),
  ];
  useEffect(() => {
    const theme = () => setDark(document.documentElement.classList.contains("dark"));
    theme();
    const observer = new MutationObserver(theme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const resize = () => setExpanded(document.fullscreenElement === room.current);
    document.addEventListener("fullscreenchange", resize);
    return () => {
      document.removeEventListener("fullscreenchange", resize);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (e: KeyboardEvent) => {
      if (!panel && e.key === "Escape" && !document.fullscreenElement) setExpanded(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", escape);
    };
  }, [expanded, panel]);
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(""), 2800);
    return () => clearTimeout(id);
  }, [message]);
  useEffect(() => {
    if (!hopping) return;
    const id = setTimeout(() => setHopping(false), 680);
    return () => clearTimeout(id);
  }, [hopping]);
  useEffect(() => {
    const observer = new ResizeObserver(
      ([
        {
          contentRect: { width, height },
        },
      ]) => {
        const narrow = width < height * 1.7;
        setCropped(narrow);
        if (!narrow) setView(50);
        setPosition(50);
      },
    );
    observer.observe(scene.current!);
    return () => observer.disconnect();
  }, []);
  function pan(step: number) {
    setView((previous) => Math.min(100, Math.max(0, previous + step)));
    setPosition(50);
  }
  async function fullscreen() {
    if (expanded) {
      if (document.fullscreenElement) await document.exitFullscreen();
      setExpanded(false);
    } else {
      try {
        await room.current!.requestFullscreen();
      } catch {
        setExpanded(true);
      }
    }
  }
  function gaze(e?: PointerEvent) {
    const el = bunny.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e ? Math.tanh((e.clientX - rect.left - rect.width / 2) / 130) : 0;
    const dy = e ? Math.tanh((e.clientY - rect.top - rect.height / 2) / 130) : 0;
    el.style.setProperty("--gx", dx * 4 + "px");
    el.style.setProperty("--gy", dy * 3 + "px");
    el.style.setProperty("--lean", dx * 4 + "deg");
  }
  function move(x: number) {
    if (!scene.current || asleep || hopping || mood !== "idle") return;
    const { width, height } = scene.current.getBoundingClientRect();
    const edge = Math.max(19, Math.min(48, (24 * height) / width, 38));
    setPosition(Math.max(edge, Math.min(100 - edge, x)));
    setHopping(true);
    game.play("hop");
    setMessage("");
  }
  function light() {
    if (asleep) game.sleep();
    setDark(!night);
    if (!asleep) game.play("light");
  }
  function action(i: number) {
    setMessage("");
    if (i === 0 && !hopping) game.pet();
    if (i === 2) game.sleep();
    if (i === 1 || i > 2) {
      game.play(i === 3 ? "play" : "click");
      setPanel(i === 1 ? "feed" : i === 3 ? "play" : i === 4 ? "shop" : "bag");
    }
  }
  const offset = cropped ? view : 50;
  const hearts = mood === "petting" ? 1 : mood === "giggling" ? 2 : mood === "tumbling" ? 3 : 0;
  const speech = asleep
    ? text("Sweet dreams…", "أحلام سعيدة…")
    : mood === "petting"
      ? text("Hee hee! ♡", "هي هي! ♡")
      : mood === "giggling"
        ? text("That tickles!", "هذا يدغدغني!")
        : mood === "tumbling"
          ? text("Again, again! ♡", "مرّة ثانية! ♡")
          : mood === "eating"
            ? text("Yum! ♡", "لذيذ! ♡")
            : message;
  return (
    <section
      ref={room}
      aria-label={text("Coco’s Room", "غرفة كوكو")}
      className={"coco-room" + (expanded ? " cc-expanded" : "")}
      dir={ar ? "rtl" : "ltr"}
    >
      <div className="cc-frame" data-night={night ? "yes" : "no"} data-mood={mood}>
        <div
          className="coco-scene"
          ref={scene}
          onPointerMove={gaze}
          onPointerLeave={() => gaze()}
          onTouchStart={(e) => {
            touch.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (!cropped || touch.current === null) return;
            const delta = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(delta) > 54) pan(delta < 0 ? 50 : -50);
            touch.current = null;
          }}
        >
          <div className="cc-world" style={{ left: offset + "%", translate: "-" + offset + "% 0" }}>
            <img
              draggable="false"
              className="cc-bed"
              alt=""
              src="/games/coco/day.webp"
              onLoad={() => setLoaded(true)}
            />
            <img
              draggable="false"
              className="cc-bed cc-night"
              alt=""
              src="/games/coco/night.webp"
            />
            {game.equipped.includes("lights") && <Sticker id="lights" />}
            <div className="cc-spots">
              {[
                { name: sleepLabel, run: game.sleep, x: 12, y: 43 },
                { name: timeLabel, run: light, x: 86, y: 31 },
                { name: actions[5], run: () => action(5), x: 95, y: 35 },
                {
                  name: text("Make a wish", "تمنّي أمنية"),
                  run: () => {
                    game.play("wish");
                    const wishes = [
                      text("Wish granted! ✧", "تحققت أمنيتكِ! ✧"),
                      text("Dream big! ♡", "احلمي بلا حدود ♡"),
                      text("I’m on your team!", "أنا أشجّعكِ!"),
                      text("You’ve got this!", "أنتِ قادرة!"),
                    ];
                    setMessage(wishes[wish.current++ % wishes.length]);
                  },
                  x: 50,
                  y: 16,
                },
              ].map(({ name, run, x, y }, i) => (
                <button
                  key={i}
                  className="cc-spot"
                  aria-label={name}
                  title={name}
                  style={{ left: x + "%", top: y + "%" }}
                  onClick={run}
                  disabled={
                    mood === "tumbling" ||
                    (i === 3 && asleep) ||
                    (cropped && offset !== [0, 100, 100, 50][i])
                  }
                >
                  <Sparkles />
                </button>
              ))}
            </div>
          </div>
          {cropped && (
            <>
              {view > 0 && (
                <button
                  className="cc-pan cc-round"
                  style={{ left: 8 }}
                  aria-label={text("Look left", "انظري يساراً")}
                  onClick={() => pan(-50)}
                >
                  <ChevronLeft />
                </button>
              )}
              {view < 100 && (
                <button
                  className="cc-pan cc-round"
                  style={{ right: 8 }}
                  aria-label={text("Look right", "انظري يميناً")}
                  onClick={() => pan(50)}
                >
                  <ChevronRight />
                </button>
              )}
            </>
          )}
          {!loaded && (
            <span className="cc-loading">{text("Fluffing the pillows…", "نرتّب الوسائد…")}</span>
          )}
          {game.equipped.map((id) =>
            ["rug", "plushie"].includes(id) ? <Sticker id={id} key={id} /> : null,
          )}
          <div className="cc-stars" aria-hidden="true">
            {Array.from({ length: 16 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: 4 + ((i * 31) % 93) + "%",
                  top: 15 + ((i * 47) % 72) + "%",
                  animationDelay: -i * 0.59 + "s",
                }}
              />
            ))}
          </div>
          {message && (
            <div className="cc-wish" key={message} aria-hidden="true">
              {Array.from({ length: 21 }, (_, i) => (
                <span
                  key={i}
                  style={{ left: 5 + ((i * 19) % 90) + "%", animationDelay: i * 0.045 + "s" }}
                >
                  ✦
                </span>
              ))}
            </div>
          )}
          <div className="cc-hud">
            <button
              className="cc-stats"
              title={text("Say hello", "قولي مرحباً")}
              onClick={() => {
                if (mood !== "idle") return;
                game.play("hello");
                setMessage(text("Hi, bestie! ♡", "أهلاً يا صديقتي! ♡"));
              }}
            >
              <span className="cc-stat-row">
                <strong>
                  {text("Lv.", "مستوى")} {game.level}
                </strong>
                <small dir="ltr">{game.xp}/100 XP</small>
              </span>
              <span className="cc-track">
                <span style={{ width: game.xp + "%" }} />
              </span>
              <span className="cc-stat-row">
                <span aria-label={text("Love", "الحب")}>
                  <Heart />
                  {game.love}
                </span>
                <span aria-label={text("Energy", "الطاقة")}>
                  <Zap />
                  {game.energy}
                </span>
              </span>
            </button>
            <div className="cc-tools">
              <span className="cc-balance" title={text("Pookies", "بوكيز")}>
                <PookieCoin />
                {game.coins}
              </span>
              <button className="cc-round" onClick={light} title={timeLabel} aria-label={timeLabel}>
                {night ? <Sun /> : <Moon />}
              </button>
              <button
                className="cc-round"
                onClick={game.toggleSound}
                aria-label={
                  game.muted ? text("Turn on sound", "تشغيل الصوت") : text("Mute", "كتم الصوت")
                }
              >
                {game.muted ? <VolumeX /> : <Volume2 />}
              </button>
              <button
                className="cc-round"
                onClick={fullscreen}
                aria-label={
                  expanded ? text("Exit full screen", "تصغير") : text("Full screen", "ملء الشاشة")
                }
              >
                {expanded ? <Minimize /> : <Maximize />}
              </button>
            </div>
          </div>
          <button
            className="cc-floor"
            aria-label={text("Tap the rug to hop", "اضغطي على السجادة للقفز")}
            disabled={asleep}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              move(
                e.detail ? (100 * (e.clientX - rect.left)) / rect.width : position >= 50 ? 30 : 70,
              );
            }}
          />
          <button
            ref={bunny}
            className={"cc-friend" + (hopping ? " cc-hop" : "")}
            data-roll={position > 50 ? "left" : "right"}
            style={{ left: position + "%" }}
            aria-label={
              asleep
                ? sleepLabel
                : hearts
                  ? text("Tickle Coco", "دغدغي كوكو")
                  : text("Pet Coco", "دلّلي كوكو")
            }
            onClick={() => action(asleep ? 2 : 0)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                move(position + (e.key === "ArrowLeft" ? -15 : 15));
              }
            }}
          >
            <span className="cc-shadow" />
            <span className="cc-jump">
              <Bunny game={game} />
              {mood === "eating" && game.treat && <Sticker id={game.treat} />}
            </span>
            {hearts > 0 &&
              [0, 1, 2].map((i) => (
                <Heart
                  className="cc-love"
                  key={mood + i}
                  style={{ left: [-3, 90, 3][i] + "%", animationDelay: i * 0.16 + "s" }}
                />
              ))}
            {speech && (
              <span className="cc-chat" role="status">
                {speech}
                {hearts > 0 && (
                  <span className="cc-tickles" aria-hidden="true">
                    {[1, 2, 3].map((n) => (
                      <Heart key={n} fill={n <= hearts ? "currentColor" : "none"} />
                    ))}
                  </span>
                )}
              </span>
            )}
          </button>
        </div>
        <div className="cc-dock">
          {actions.map((label, i) => (
            <button
              key={i}
              disabled={
                !game.ready ||
                mood === "tumbling" ||
                (i === 0 && (asleep || mood === "eating" || hopping)) ||
                ((i === 1 || i === 3) && mood !== "idle")
              }
              onClick={() => action(i)}
            >
              <span aria-hidden="true" className={"cc-art cc-art-" + i} />
              {label}
            </button>
          ))}
        </div>
      </div>
      {panel && (
        <Activities
          game={game}
          ar={ar}
          panel={panel}
          open={setPanel}
          close={() => setPanel(undefined)}
        />
      )}
    </section>
  );
}
