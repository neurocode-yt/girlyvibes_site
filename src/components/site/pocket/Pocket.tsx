import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  Dices,
  Maximize,
  Minimize,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import { updateWallet, usePookies } from "@/lib/pookies";
import { useSounds } from "../boba/sounds";
import { PookieCoin } from "../Pookies";
import { useGameScreen } from "../useGameScreen";
import type { GameProps } from "./play";
import { Hunt, Memory } from "./Charms";
import { Pictures } from "./Pictures";
import { Flowers } from "./flowers";
import { Sudoku, Sums, Trail } from "./numbers";
import { Bracelet, Melody } from "./studio";
import "./pictures.css";
import "./pocket.css";

// Covers are arranged by row in covers.webp.
const games = [
  {
    id: "picture",
    en: "Picture Puzzle",
    ar: "ركّبي الصورة",
    Board: Pictures,
    accent: "#bd3261",
    tint: "#ffe2ef",
  },
  {
    id: "memory",
    en: "Memory Pairs",
    ar: "لعبة الذاكرة",
    Board: Memory,
    accent: "#8544a9",
    tint: "#eee2ff",
  },
  {
    id: "hunt",
    en: "Charm Hunt",
    ar: "كنوز مخفية",
    Board: Hunt,
    accent: "#167d90",
    tint: "#d3f5fd",
  },
  {
    id: "sudoku",
    en: "Mini Sudoku",
    ar: "سودوكو صغيرة",
    Board: Sudoku,
    accent: "#3965af",
    tint: "#deefff",
  },
  {
    id: "sums",
    en: "Macaron Math",
    ar: "جمع الماكرون",
    Board: Sums,
    accent: "#b33f33",
    tint: "#ffdfd4",
  },
  {
    id: "trail",
    en: "Number Trail",
    ar: "درب الأرقام",
    Board: Trail,
    accent: "#207855",
    tint: "#d7f6e1",
  },
  {
    id: "flowers",
    en: "Flower Sort",
    ar: "رتّبي الزهور",
    Board: Flowers,
    accent: "#b44526",
    tint: "#ffe5c3",
  },
  {
    id: "bracelet",
    en: "Bead Boutique",
    ar: "أساور الخرز",
    Board: Bracelet,
    accent: "#ba2964",
    tint: "#ffd5e7",
  },
  {
    id: "melody",
    en: "Melody Maker",
    ar: "كرّري اللحن",
    Board: Melody,
    accent: "#6742b4",
    tint: "#e7e1ff",
  },
];
type Game = (typeof games)[number];

const levels = [
  { en: "Easy", ar: "سهل", value: 1, prize: 10 },
  { en: "Medium", ar: "متوسط", value: 2, prize: 15 },
  { en: "Hard", ar: "صعب", value: 3, prize: 20 },
];

function colors(game: Game) {
  return { "--pk-accent": game.accent, "--pk-tint": game.tint } as CSSProperties;
}

function cover(index: number) {
  // Artwork rows have different heights. Keep a slim inset on each side.
  const row = Math.floor(index / 3);
  const top = [2, 344, 656][row];
  const height = [337, 307, 366][row];
  return {
    backgroundSize: "302.36% " + 102400 / height + "%",
    backgroundPosition:
      ((2 + (index % 3) * 512) * 100) / 1028 + "% " + (top * 100) / (1024 - height) + "%",
  };
}

export default function Pocket({ ar }: { ar: boolean }) {
  const [game, setGame] = useState<Game>();
  const [level, setLevel] = useState(levels[0]);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<"won" | "error">();
  const host = useRef<HTMLElement>(null);
  const last = useRef<Game>(undefined);
  const settled = useRef(false);
  const { expanded, full } = useGameScreen(host);
  const { puzzlesMuted, puzzleStars, balance } = usePookies();
  useEffect(() => {
    for (const sheet of ["scenes", "charms"]) {
      const image = new Image();
      image.fetchPriority = "low";
      image.src = "/games/pocket/" + sheet + ".webp";
    }
  }, []);
  const audio = useSounds(ar, puzzlesMuted);
  const lang = ar ? "ar" : "en";
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const muteLabel = puzzlesMuted ? t("Turn on sound", "تشغيل الصوت") : t("Mute", "كتم الصوت");
  const fullLabel = expanded
    ? t("Exit full screen", "تصغير الشاشة")
    : t("Full screen", "ملء الشاشة");
  const sound: GameProps["sound"] = (kind, pitch) => {
    if (kind === "note") audio.sound("note", pitch);
    else if (kind === "miss") audio.sound("oops");
    else if (kind === "match") audio.sound("serve");
    else if (kind === "flip") audio.sound("note", 2);
    else audio.sound("tap");
  };

  useEffect(() => {
    const panel = host.current;
    if (!panel) return;
    if (!last.current) {
      if (expanded) return;
      const frame = requestAnimationFrame(() => {
        document.getElementById("now-playing")?.scrollIntoView({ behavior: "instant" });
      });
      return () => cancelAnimationFrame(frame);
    }
    const next = game
      ? panel.querySelector<HTMLElement>(result ? ".pk-won" : ".pk-stage")
      : panel.querySelector<HTMLElement>('[data-board="' + last.current.id + '"]');
    next?.focus({ preventScroll: true });
    if (expanded) panel.scrollTop = 0;
    else if (
      panel.getBoundingClientRect().top < 75 ||
      panel.getBoundingClientRect().bottom > window.innerHeight
    )
      panel.scrollIntoView({ block: "start", behavior: "instant" });
  }, [game, round, result, expanded]);

  function open(next?: Game, difficulty = level) {
    audio.sound("tap");
    if (next) last.current = next;
    settled.current = false;
    setRound((r) => r + 1);
    setLevel(difficulty);
    setResult(undefined);
    setGame(next);
  }

  async function win() {
    if (!game || settled.current) return;
    settled.current = true;
    const star = game.id + "-" + level.value;
    try {
      await updateWallet((wallet) => ({
        ...wallet,
        balance: wallet.balance + level.prize,
        puzzleStars: wallet.puzzleStars.includes(star)
          ? wallet.puzzleStars
          : [...wallet.puzzleStars, star],
      }));
    } catch {
      if (active.current === round) setResult("error");
      return;
    }
    if (active.current !== round) return;
    audio.sound("cash");
    setResult("won");
  }
  const active = useRef(0);
  useEffect(() => {
    active.current = round;
    return () => {
      active.current = -1;
    };
  }, [round]);

  const back = t("Game shelf", "رفّ الألعاب");
  const again = t("New round", "جولة جديدة");
  const total = games.filter((g) => puzzleStars.includes(g.id + "-" + level.value)).length;
  return (
    <section
      ref={host}
      dir={ar ? "rtl" : "ltr"}
      lang={lang}
      aria-label={t("Pookie Puzzles", "ألغاز بوكي")}
      className={"pk-arcade" + (expanded ? " pk-full" : "")}
      style={game ? colors(game) : undefined}
    >
      <div className="pk-frame">
        <div className="pk-toolbar">
          {game ? (
            <button
              className="pk-tool pk-backlink"
              type="button"
              aria-label={back}
              title={back}
              onClick={() => open()}
            >
              <ArrowLeft />
              <span>{back}</span>
            </button>
          ) : (
            <span className="pk-balance">
              <PookieCoin />
              <bdi>
                {balance.toLocaleString(lang, {
                  notation: balance >= 10000 ? "compact" : "standard",
                })}
              </bdi>
            </span>
          )}
          {game ? (
            <h3>
              {game[lang]}
              <small>{level[lang]}</small>
            </h3>
          ) : (
            <div className="pk-difficulties" role="group" aria-label={t("Difficulty", "الصعوبة")}>
              {levels.map((l) => (
                <button
                  type="button"
                  key={l.value}
                  data-level={l.value}
                  aria-pressed={l === level}
                  onClick={() => {
                    setLevel(l);
                    sound("tap");
                  }}
                >
                  {l[lang]}
                </button>
              ))}
            </div>
          )}
          <div className="pk-tools">
            {game && !result && (
              <button
                type="button"
                className="pk-tool"
                title={again}
                aria-label={again}
                data-action="restart"
                onClick={() => open(game)}
              >
                <RotateCcw />
              </button>
            )}
            <button
              type="button"
              className="pk-tool"
              title={muteLabel}
              aria-label={muteLabel}
              data-action="sound"
              onClick={() => void updateWallet((w) => ({ ...w, puzzlesMuted: !w.puzzlesMuted }))}
            >
              {puzzlesMuted ? <VolumeX /> : <Volume2 />}
            </button>
            <button
              type="button"
              className="pk-tool"
              title={fullLabel}
              aria-label={fullLabel}
              data-action="fullscreen"
              onClick={full}
            >
              {expanded ? <Minimize /> : <Maximize />}
            </button>
          </div>
        </div>
        {!game ? (
          <>
            <div className="pk-shelf">
              {games.map((g, i) => {
                const cleared = puzzleStars.includes(g.id + "-" + level.value);
                return (
                  <button
                    key={g.id}
                    type="button"
                    data-board={g.id}
                    className="pk-cover"
                    style={colors(g)}
                    onClick={() => open(g)}
                  >
                    <span className="pk-print" style={cover(i)} aria-hidden />
                    <span className="pk-title">{g[lang]}</span>
                    {cleared && (
                      <span className="pk-star">
                        <Star fill="#ffca42" aria-label={t("Completed", "مكتملة")} />
                      </span>
                    )}
                    <span className="pk-go" aria-hidden>
                      <Play fill="currentColor" />
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="pk-foot">
              <span>
                <Star fill="#ffca42" aria-label={t("Completed", "مكتملة")} />
                <bdi>
                  {total} / {games.length}
                </bdi>
              </span>
              <button
                className="pk-primary"
                type="button"
                data-action="random"
                onClick={() => {
                  const fresh = games.filter(
                    (g) => !puzzleStars.includes(g.id + "-" + level.value),
                  );
                  const pool = fresh.length ? fresh : games;
                  open(pool[Math.floor(Math.random() * pool.length)]);
                }}
              >
                <Dices />
                {t("Surprise me", "اختاري لي")}
              </button>
              <span>
                <PookieCoin />
                <bdi>+{level.prize}</bdi> {t("per win", "للفوز")}
              </span>
            </div>
          </>
        ) : (
          <>
            {result && (
              <div className="pk-won" tabIndex={-1} role="status">
                {result === "won" ? (
                  <>
                    <strong>
                      <Star fill="#ffd15a" />
                      {t("You did it!", "أبدعتِ!")}
                    </strong>
                    <span>
                      <PookieCoin />
                      <bdi>+{level.prize}</bdi> {t("Pookies", "بوكيز")}
                    </span>
                  </>
                ) : (
                  <span>{t("Couldn’t save this reward.", "تعذّر حفظ المكافأة.")}</span>
                )}
                <div>
                  <button
                    type="button"
                    className="pk-tool"
                    data-action="again"
                    onClick={() => open(game)}
                  >
                    {t("Play again", "العبي مجدداً")}
                  </button>
                  {level.value < 3 ? (
                    <button
                      type="button"
                      className="pk-primary"
                      data-action="harder"
                      onClick={() => open(game, levels[level.value])}
                    >
                      {t("Next level", "المستوى التالي")}
                    </button>
                  ) : (
                    <button type="button" className="pk-primary" onClick={() => open()}>
                      {back}
                    </button>
                  )}
                </div>
              </div>
            )}
            <div
              className="pk-stage"
              data-game-id={game.id}
              tabIndex={-1}
              inert={!!result}
              key={round}
            >
              <game.Board ar={ar} level={level.value} win={win} sound={sound} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
