import { useEffect, useState } from "react";
import { Check, Equal, EqualNot, Plus } from "lucide-react";
import type { GameProps } from "../play";
import { macaronRounds } from "./boards";

export function Sums({ ar, level, win, sound }: GameProps) {
  const [rounds] = useState(() => macaronRounds(level));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const { values, target } = rounds[index];
  const count = level + 1;
  const sum = picked.reduce((total, n) => total + n, 0);
  const full = picked.length === count;
  const correct = full && sum === target;
  const more = index + 1 < rounds.length;

  function feedback() {
    if (correct) return ar ? "ممتاز!" : "Perfect!";
    if (full) return ar ? `المجموع ${sum}، بدّلي حبة` : `Sum is ${sum}. Swap one!`;
    return ar ? `المجموع الآن ${sum}` : `Total so far · ${sum}`;
  }

  useEffect(() => {
    if (!correct || !more) return;
    const id = window.setTimeout(() => {
      setPicked([]);
      setIndex((i) => i + 1);
    }, 650);
    return () => window.clearTimeout(id);
  }, [correct, more]);

  function choose(n: number) {
    if (correct) return;
    const next = picked.includes(n)
      ? picked.filter((value) => value !== n)
      : full
        ? [...picked.slice(0, -1), n]
        : [...picked, n];
    setPicked(next);
    if (next.length < count) sound("tap");
    else if (next.reduce((total, value) => total + value, 0) !== target) sound("miss");
    else if (more) sound("match");
    else win();
  }

  return (
    <div className="pn-game pn-sums">
      <p className="pn-guide">
        {ar
          ? `اختاري ${count} من حبات الماكرون ليكون المجموع ${target}.`
          : `Pick ${count} macarons that add up to ${target}.`}
      </p>
      <div className="pn-equation" dir="ltr" data-full={full} data-correct={correct}>
        {Array.from({ length: count }, (_, i) => (
          <span key={i}>
            {i > 0 && <Plus aria-label="+" />}
            <b data-empty={!picked[i]}>{picked[i] ?? "?"}</b>
          </span>
        ))}
        {full && !correct ? <EqualNot aria-label="≠" /> : <Equal aria-label="=" />}
        <strong>{target}</strong>
      </div>
      <div className="pn-tray" data-round={index + 1} data-columns={level === 1 ? 3 : 4}>
        {values.map((n, slot) => (
          <button
            type="button"
            key={slot}
            onClick={() => choose(n)}
            aria-pressed={picked.includes(n)}
            data-color={n % 5}
          >
            <b key={n}>{n}</b>
            {picked.includes(n) && <Check aria-hidden size={17} />}
          </button>
        ))}
      </div>
      <div className="pn-score">
        <span>
          {ar ? "الجولة" : "Round"}{" "}
          <bdi>
            {index + 1} / {rounds.length}
          </bdi>
        </span>
        <span role="status">{feedback()}</span>
      </div>
    </div>
  );
}
