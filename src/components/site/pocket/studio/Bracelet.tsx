import { useEffect, useRef, useState } from "react";
import { Check, Crown, Diamond, Flower, Heart, Link2, Moon, Star, Undo2 } from "lucide-react";
import { shuffle, type GameProps } from "../play";

const charms = [
  { id: "rose", name: "Heart", ar: "قلب", Icon: Heart },
  { id: "aqua", name: "Star", ar: "نجمة", Icon: Star },
  { id: "lilac", name: "Flower", ar: "زهرة", Icon: Flower },
  { id: "honey", name: "Crown", ar: "تاج", Icon: Crown },
  { id: "jade", name: "Diamond", ar: "ماسة", Icon: Diamond },
  { id: "iris", name: "Moon", ar: "هلال", Icon: Moon },
];

function newDesign(level: number) {
  const tray = charms.slice(0, 3 + level);
  const motif = shuffle(tray).slice(0, -1);
  return [...motif, ...motif];
}

function Bead({ charm }: { charm: (typeof charms)[number] }) {
  const Icon = charm.Icon;
  return (
    <span className="ps-jewel" data-charm={charm.id} aria-hidden>
      <Icon strokeWidth={2} />
    </span>
  );
}

// In the tray the thread hangs from two posts. Once full it closes into an oval.
function position(index: number, length: number, closed: boolean) {
  const fraction = (index + 0.5) / length;
  const radians = (fraction - 0.5) * (closed ? 2 * Math.PI : 1.84);
  return {
    insetInlineStart: 50 + 50 * Math.sin(radians) + "%",
    top: 50 + 50 * Math.cos(radians) + "%",
  };
}

export function Bracelet({ ar, level, sound, win }: GameProps) {
  const [design] = useState(() => newDesign(level));
  const [count, setCount] = useState(0);
  const [miss, setMiss] = useState("");
  const clasp = useRef<HTMLButtonElement>(null);
  const finished = count === design.length;
  const visible = design.length - (level - 1) * 2;
  const next = design[count];
  const t = (en: string, arabic: string) => (ar ? arabic : en);

  useEffect(() => {
    if (finished) clasp.current?.focus({ preventScroll: true });
  }, [finished]);

  function add(id: string) {
    if (finished) return;
    if (id !== next.id) {
      sound("miss");
      setMiss(id);
      return;
    }
    setMiss("");
    setCount(count + 1);
    sound(count + 1 === design.length ? "match" : "flip");
  }

  function undo() {
    sound("tap");
    setCount(count - 1);
    setMiss("");
  }

  return (
    <div className="ps-studio ps-bracelet" dir={ar ? "rtl" : "ltr"}>
      <p className="ps-guide" role="status">
        {finished
          ? t("All set! Fasten the clasp.", "اكتمل السوار! أغلقي المشبك.")
          : miss
            ? t("Try this charm instead", "جرّبي هذه الخرزة") + " · " + t(next.name, next.ar)
            : level === 1
              ? t("Tap the charms in this order.", "اختاري الخرز بهذا الترتيب.")
              : t("Repeat the pattern to fill the gaps.", "كرّري النمط لإكمال الفراغات.")}
        <bdi>
          {count} / {design.length}
        </bdi>
      </p>
      <ol className="ps-pattern" aria-label={t("Pattern", "النمط")}>
        {design.map((charm, i) => {
          const hidden = i >= visible && i >= count && !(i === count && miss);
          return (
            <li
              key={i}
              data-step={i < count ? "done" : i === count ? "current" : "next"}
              aria-current={i === count ? "step" : undefined}
            >
              {hidden ? (
                <span className="ps-blank">{ar ? "؟" : "?"}</span>
              ) : (
                <>
                  <span className="sr-only">{t(charm.name, charm.ar)}</span>
                  <Bead charm={charm} />
                </>
              )}
              {i < count && <Check aria-hidden />}
            </li>
          );
        })}
      </ol>
      <div className="ps-velvet" data-complete={finished} aria-hidden>
        <div className="ps-chain">
          {design.map((charm, i) => (
            <span
              className="ps-slot"
              key={i}
              data-active={count === i}
              style={position(i, design.length, finished)}
            >
              {i < count && <Bead charm={charm} />}
            </span>
          ))}
          {finished && <Link2 className="ps-clasp" />}
        </div>
      </div>
      {!finished && (
        <div className="ps-tray">
          {charms.slice(0, 3 + level).map((charm) => (
            <button
              key={charm.id}
              type="button"
              onClick={() => add(charm.id)}
              data-miss={miss === charm.id}
              aria-label={t(charm.name, charm.ar)}
            >
              <Bead charm={charm} />
            </button>
          ))}
        </div>
      )}
      <div className="ps-actions">
        <button className="ps-action" type="button" onClick={undo} disabled={!count}>
          <Undo2 aria-hidden />
          {t("Undo", "تراجع")}
        </button>
        {finished && (
          <button ref={clasp} type="button" className="ps-action ps-primary" onClick={win}>
            <Link2 aria-hidden />
            {t("Fasten clasp", "إغلاق المشبك")}
          </button>
        )}
      </div>
    </div>
  );
}
