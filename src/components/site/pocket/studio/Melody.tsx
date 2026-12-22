import { useEffect, useState } from "react";
import { Headphones, Music2, Play, RotateCcw, Star } from "lucide-react";
import type { GameProps } from "../play";

const notes = [
  { en: "Do", ar: "دو" },
  { en: "Re", ar: "ري" },
  { en: "Mi", ar: "مي" },
  { en: "Fa", ar: "فا" },
  { en: "Sol", ar: "صول" },
  { en: "La", ar: "لا" },
];
const phrases = 3;

function newTune(choices: number) {
  // Avoid consecutive duplicates so every beat is visible even on mute.
  const tune = [Math.floor(Math.random() * choices)];
  while (tune.length < choices - 2 + phrases) {
    const pitch = Math.floor(Math.random() * (choices - 1));
    tune.push(pitch >= tune[tune.length - 1] ? pitch + 1 : pitch);
  }
  return tune;
}

type Phase = "ready" | "listening" | "playing" | "next" | "finished";

export function Melody({ ar, level, sound, win }: GameProps) {
  const keys = notes.slice(0, level + 3);
  const [tune] = useState(() => newTune(keys.length));
  const [phrase, setPhrase] = useState(1);
  const [phase, setPhase] = useState<Phase>("ready");
  const [step, setStep] = useState(0);
  const [miss, setMiss] = useState<number | null>(null);
  const length = keys.length - 2 + phrase;
  const listening = phase === "listening";
  const playing = phase === "playing";
  const t = (en: string, arabic: string) => (ar ? arabic : en);

  function listen() {
    if (listening || phase === "finished") return;
    if (phase === "next") setPhrase(phrase + 1);
    setMiss(null);
    setPhase("listening");
    setStep(1);
    sound("note", tune[0]);
  }

  useEffect(() => {
    if (!listening) return;
    const timer = window.setTimeout(
      () => {
        if (step < length) {
          sound("note", tune[step]);
          setStep(step + 1);
        } else {
          setStep(0);
          setPhase("playing");
        }
      },
      880 - level * 90,
    );
    return () => window.clearTimeout(timer);
  }, [listening, step, level, length, tune, sound]);

  function hit(pitch: number) {
    if (!playing) return;
    if (pitch !== tune[step]) {
      sound("miss");
      setMiss(pitch);
      return;
    }
    setMiss(null);
    sound("note", pitch);
    setStep(step + 1);
    if (step + 1 < length) return;
    if (phrase === phrases) {
      setPhase("finished");
      win();
    } else {
      setPhase("next");
    }
  }

  const prompt = {
    ready: t("Listen, then copy the notes.", "استمعي ثم كرّري النغمات."),
    listening: t("Watch the glowing keys.", "راقبي المفاتيح المضيئة."),
    playing:
      miss === null
        ? t("Your turn! Play the tune.", "دوركِ الآن! اعزفي اللحن.")
        : t("Try the glowing key.", "جرّبي المفتاح المضيء."),
    next: t("Lovely! One more note this time.", "أحسنتِ! سنضيف نغمة أخرى."),
    finished: t("Beautifully played!", "عزف رائع!"),
  };
  const active = listening ? tune[step - 1] : miss !== null ? tune[step] : null;
  return (
    <div
      className="ps-studio ps-melody"
      dir={ar ? "rtl" : "ltr"}
      data-phase={phase}
      onKeyDown={(event) => {
        if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
        const digit = event.key.replace(/[١-٦]/, (n) => String(n.charCodeAt(0) - 1632));
        const pitch = Number(digit) - 1;
        if (pitch >= 0 && pitch < keys.length) hit(pitch);
      }}
    >
      <p className="ps-guide" role="status">
        {prompt[phase]}
        {active !== null && (
          <span className="sr-only">{t(notes[active].en, notes[active].ar)}</span>
        )}
        <bdi>
          {phrase} / {phrases}
        </bdi>
      </p>
      <div className="ps-piano" dir="ltr">
        <div className="ps-score">
          <Music2 aria-hidden />
          <ol aria-label={t("Notes", "النغمات")}>
            {tune.slice(0, length).map((pitch, i) => (
              <li key={i} data-pitch={i < step ? pitch : undefined}>
                {i < step ? t(notes[pitch].en, notes[pitch].ar) : <Star aria-hidden />}
              </li>
            ))}
          </ol>
        </div>
        <div className="ps-keys">
          {keys.map((note, pitch) => (
            <button
              type="button"
              key={pitch}
              className="ps-key"
              data-pitch={pitch}
              data-lit={active === pitch}
              data-miss={miss === pitch}
              aria-disabled={!playing}
              aria-keyshortcuts={String(pitch + 1)}
              onClick={() => hit(pitch)}
            >
              <Star aria-hidden />
              {t(note.en, note.ar)}
              <span>{pitch + 1}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="ps-actions">
        <button
          type="button"
          className="ps-action ps-primary"
          aria-disabled={listening || phase === "finished"}
          onClick={listen}
        >
          {listening ? (
            <Headphones aria-hidden />
          ) : playing ? (
            <RotateCcw aria-hidden />
          ) : (
            <Play aria-hidden fill="currentColor" />
          )}
          {listening
            ? t("Listening…", "استمعي…")
            : playing
              ? t("Replay", "إعادة اللحن")
              : phase === "ready"
                ? t("Play tune", "اسمعي اللحن")
                : t("Next tune", "اللحن التالي")}
        </button>
      </div>
    </div>
  );
}
