import { useState } from "react";
import { Flower, Sprout } from "lucide-react";
import type { GameProps } from "../play";
import { flowerTrail } from "./boards";

export function Trail({ ar, level, win, sound }: GameProps) {
  const [{ side, step, path, values }] = useState(() => flowerTrail(level));
  const [count, setCount] = useState(0);
  const [miss, setMiss] = useState(-1);
  const target = (count + 1) * step;

  function grow(index: number) {
    if (count >= path.length || values[index] < target) return;
    if (path[count] !== index) {
      setMiss(index);
      sound("miss");
      return;
    }
    setMiss(-1);
    setCount(count + 1);
    if (count + 1 === path.length) win();
    else sound("match");
  }

  return (
    <div className="pn-game pn-trail">
      <p className="pn-guide">
        {ar
          ? `ابدئي من ${step} وأضيفي ${step} في كل مرة لتتفتّح الزهور.`
          : `Start at ${step} and add ${step} each time to grow the flowers.`}
      </p>
      <div className="pn-score">
        <span>
          <Sprout aria-hidden size={20} />
          <bdi>
            {count} / {path.length}
          </bdi>
        </span>
        <span role="status">
          {count < path.length &&
            (miss === -1
              ? ar
                ? `التالي ${target}`
                : `Next · ${target}`
              : ar
                ? `ابحثي عن ${target}`
                : `Look for ${target}`)}
        </span>
      </div>
      <div className="pn-garden" dir="ltr" data-side={side}>
        {values.map((n, i) => {
          const position = n / step - 1;
          const bloomed = position < count;
          const link = position > 0 && bloomed ? path[position - 1] - i : 0;
          return (
            <button
              type="button"
              key={i}
              onClick={() => grow(i)}
              aria-disabled={bloomed}
              data-miss={i === miss}
              data-link={
                link === 1
                  ? "right"
                  : link === -1
                    ? "left"
                    : link > 0
                      ? "down"
                      : link < 0
                        ? "up"
                        : undefined
              }
            >
              {bloomed && <Flower fill="currentColor" aria-hidden />}
              <b>{n}</b>
            </button>
          );
        })}
      </div>
    </div>
  );
}
