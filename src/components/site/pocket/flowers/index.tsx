import { useId, useState } from "react";
import { Lightbulb, Undo2, Check } from "lucide-react";
import type { GameProps } from "../play";
import { Blossoms } from "./Blossoms";
import { bouquet, deal, fits, suggest, transfer, topCount } from "./sort";
import "./flowers.css";

const names = [
  ["Pink", "وردي"],
  ["Yellow", "أصفر"],
  ["Purple", "بنفسجي"],
  ["Blue", "أزرق"],
  ["Orange", "برتقالي"],
];

export function Flowers({ ar, level, sound, win }: GameProps) {
  const size = level === 1 ? 3 : 4;
  const colors = level + 2;
  const [history, setHistory] = useState(() => [deal(colors, size)]);
  const [from, select] = useState<number>();
  const [hint, setHint] = useState<number>();
  const [notice, setNotice] = useState<"stuck" | "wrong" | "hint">();
  const id = useId();
  const board = history[history.length - 1];
  const done = board.filter((vase) => bouquet(vase, size)).length;

  function move(to: number) {
    if (done === colors) return;
    setHint(undefined);
    setNotice(undefined);
    if (from === undefined || to === from) {
      sound("tap");
      select(from === to ? undefined : to);
      return;
    }
    if (!fits(board[from], board[to], size)) {
      setNotice("wrong");
      sound("miss");
      return;
    }
    const next = transfer(board, { from, to });
    setHistory([...history, next]);
    select(undefined);
    sound(bouquet(next[to], size) ? "match" : "flip");
    if (next.every((vase) => !vase.length || bouquet(vase, size))) win();
  }

  function help() {
    const tip = suggest(board, size);
    select(tip?.from);
    setHint(tip?.to);
    setNotice(tip ? "hint" : "stuck");
    sound("tap");
  }

  function undo() {
    setHistory(history.slice(0, -1));
    select(undefined);
    setHint(undefined);
    setNotice(undefined);
    sound("tap");
  }

  const text = {
    stuck: ar
      ? "الطريق مسدود. تراجعي عن حركة وجربي ثانية."
      : "No solution from here. Undo a move and try again.",
    wrong: ar
      ? "اختاري مزهرية فارغة أو فيها نفس الزهرة ومساحة كافية."
      : "Pick an empty vase or matching flowers with room for the whole bunch.",
    hint: ar ? "انقلي الزهور إلى المزهرية الذهبية." : "Move the lifted flowers to the gold vase.",
  };
  return (
    <div className="pf-garden">
      <Blossoms id={id} />
      <p>
        {ar
          ? "اجمعي كل نوع في مزهرية واحدة. انقلي الزهور العلوية إلى مثلها أو إلى مزهرية فارغة."
          : "Sort one kind per vase. Move the top flowers onto a match or into an empty vase."}
      </p>
      <div className="pf-shelf">
        {board.map((vase, i) => {
          const full = bouquet(vase, size);
          const picked = from === i;
          const label = vase
            .map((n) => names[n][ar ? 1 : 0])
            .reverse()
            .join(", ");
          const possible = from !== undefined && fits(board[from], vase, size);
          return (
            <button
              key={i}
              type="button"
              className="pf-vase"
              onClick={() => move(i)}
              data-possible={possible}
              data-hint={i === hint}
              aria-pressed={picked}
              disabled={full || (from === undefined && !vase.length)}
              aria-label={
                (ar ? "مزهرية " : "Vase ") + (i + 1) + " · " + (label || (ar ? "فارغة" : "Empty"))
              }
            >
              <span className="pf-glass">
                {Array.from({ length: size }, (_, j) => (
                  <span
                    key={j}
                    className="pf-slot"
                    data-lift={picked && j >= vase.length - topCount(vase)}
                  >
                    {j < vase.length && (
                      <svg aria-hidden="true" key={vase[j]} viewBox="0 0 72 72">
                        <use href={"#" + id + vase[j]} />
                      </svg>
                    )}
                  </span>
                ))}
              </span>
              {full && <Check className="pf-check" size={21} aria-hidden />}
            </button>
          );
        })}
      </div>
      <div className="pf-tools">
        <button type="button" onClick={undo} disabled={history.length === 1}>
          <Undo2 size={17} />
          {ar ? "تراجع" : "Undo"}
        </button>
        <bdi>
          {done} / {colors}
        </bdi>
        <button type="button" onClick={help} disabled={done === colors}>
          <Lightbulb size={17} />
          {ar ? "تلميح" : "Hint"}
        </button>
      </div>
      <p role="status">{notice ? text[notice] : ""}</p>
    </div>
  );
}
