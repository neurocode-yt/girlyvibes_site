import { useEffect, useState } from "react";
import { Heart, Search } from "lucide-react";
import { shuffle, type GameProps } from "./play";

const labels = [
  ["Bow", "فيونكة"],
  ["Strawberry", "فراولة"],
  ["Butterfly", "فراشة"],
  ["Star", "نجمة"],
  ["Bunny", "أرنب"],
  ["Shell", "صدفة"],
  ["Clover", "برسيم"],
  ["Diamond", "ماسة"],
  ["Ice cream", "مثلجات"],
  ["Cherries", "كرز"],
  ["Moon", "قمر"],
  ["Donut", "دونات"],
  ["Kitten", "قطة"],
  ["Flower", "زهرة"],
  ["Heart", "قلب"],
  ["Skate", "حذاء تزلج"],
];
const ids = labels.map((_, i) => i);

function Charm({ id }: { id: number }) {
  return (
    <span
      className="pk-charm"
      aria-hidden
      style={{
        backgroundPosition: ((id % 4) * 100) / 3 + "% " + (Math.floor(id / 4) * 100) / 3 + "%",
      }}
    />
  );
}

export function Memory({ ar, level, sound, win }: GameProps) {
  const [deck] = useState(() => {
    const choices = shuffle(ids).slice(0, 4 + 2 * level);
    return shuffle([...choices, ...choices]);
  });
  const [open, setOpen] = useState<number[]>([]);
  const [matches, setMatches] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  useEffect(() => {
    if (open.length !== 2) return;
    const timer = window.setTimeout(() => setOpen([]), 950);
    return () => window.clearTimeout(timer);
  }, [open]);

  function turn(i: number) {
    const id = deck[i];
    if (open.length === 2 || open.includes(i) || matches.includes(id)) return;
    if (!open.length) {
      sound("flip");
      setOpen([i]);
      return;
    }
    setMoves(moves + 1);
    if (id !== deck[open[0]]) {
      sound("miss");
      setOpen([...open, i]);
      return;
    }
    setOpen([]);
    setMatches([...matches, id]);
    if (matches.length + 1 === deck.length / 2) win();
    else sound("match");
  }

  return (
    <div className="pk-art">
      <p className="pk-guide">
        {ar
          ? "اقلبي بطاقتين في كل مرة لتجدي الأزواج المتطابقة."
          : "Turn over two cards at a time to find every matching pair."}
      </p>
      <div className="pk-memory" data-level={level}>
        {deck.map((id, i) => {
          const matched = matches.includes(id);
          const shown = matched || open.includes(i);
          return (
            <button
              type="button"
              key={i}
              aria-pressed={shown}
              aria-disabled={matched}
              aria-label={
                (ar ? "بطاقة " : "Card ") + (i + 1) + (shown ? " · " + labels[id][ar ? 1 : 0] : "")
              }
              onClick={() => turn(i)}
            >
              <span className="pk-card">
                <span className="pk-back">
                  <Heart aria-hidden fill="currentColor" />
                </span>
                <span className="pk-face">
                  <Charm id={id} />
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="pk-count" role="status">
        <span>
          {ar ? "الأزواج" : "Pairs"}{" "}
          <bdi>
            {matches.length} / {deck.length / 2}
          </bdi>
        </span>
        <span>
          {ar ? "المحاولات" : "Turns"} {moves}
        </span>
      </div>
    </div>
  );
}

function hideCharms(level: number) {
  const side = level + 3;
  const rounds = level + 2;
  const targets = shuffle(ids).slice(0, rounds);
  return targets.map((target, round) => {
    const count = level + 1 + (round % 2);
    const others = shuffle(ids.filter((id) => id !== target)).slice(0, side + 3);
    const pieces = Array.from({ length: side * side }, (_, i) =>
      i < count ? target : others[i % others.length],
    );
    return {
      target,
      count,
      items: shuffle(pieces).map((id) => ({ id, turn: Math.floor(Math.random() * 72) - 36 })),
    };
  });
}

export function Hunt({ ar, level, sound, win }: GameProps) {
  const [rounds] = useState(() => hideCharms(level));
  const [round, setRound] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const [miss, setMiss] = useState(-1);
  const { target, count, items } = rounds[round];
  const clear = found.length === count;
  const last = round === rounds.length - 1;
  useEffect(() => {
    if (!clear || last) return;
    const timer = window.setTimeout(() => {
      setFound([]);
      setRound((r) => r + 1);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [clear, last]);

  function find(i: number) {
    if (clear || found.includes(i)) return;
    if (items[i].id !== target) {
      sound("miss");
      setMiss(i);
      return;
    }
    setMiss(-1);
    setFound([...found, i]);
    if (found.length + 1 === count && last) win();
    else sound("match");
  }

  return (
    <div className="pk-art">
      <div className="pk-target" role="status">
        <Search size={20} aria-hidden />
        <span>{ar ? "اجمعي كل القطع المطابقة" : "Find every match"}</span>
        <span className="sr-only">{labels[target][ar ? 1 : 0]}</span>
        <Charm id={target} />
        <bdi>
          {found.length} / {count}
        </bdi>
      </div>
      <div
        className="pk-hunt"
        data-round={round + 1}
        style={{ gridTemplateColumns: "repeat(" + (level + 3) + ",1fr)" }}
      >
        {items.map(({ id, turn }, i) => (
          <button
            type="button"
            key={i}
            data-miss={miss === i}
            aria-label={labels[id][ar ? 1 : 0]}
            aria-pressed={found.includes(i)}
            onClick={() => find(i)}
          >
            <span style={{ display: "block", rotate: turn + "deg", pointerEvents: "none" }}>
              <Charm id={id} />
            </span>
          </button>
        ))}
      </div>
      <div role="status" className="pk-count">
        <span>
          {ar ? "الجولة" : "Round"}{" "}
          <bdi>
            {round + 1} / {rounds.length}
          </bdi>
        </span>
        {miss >= 0 && <span>{ar ? "حاولي ثانية" : "Try again"}</span>}
      </div>
    </div>
  );
}
