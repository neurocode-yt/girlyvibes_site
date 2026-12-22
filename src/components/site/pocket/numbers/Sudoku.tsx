import { useRef, useState, type KeyboardEvent } from "react";
import { Heart, Lightbulb } from "lucide-react";
import type { GameProps } from "../play";
import { sudokuBoard } from "./boards";

const keys = ["1234", "١٢٣٤", "۱۲۳۴"];

export function Sudoku({ ar, level, win, sound }: GameProps) {
  const [{ solution, grid }] = useState(() => sudokuBoard(level));
  const [cells, setCells] = useState(grid);
  const [active, setActive] = useState(() => grid.indexOf(0));
  const [miss, setMiss] = useState(0);
  const [hint, setHint] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const blanks = grid.filter((n) => !n).length;
  const filled = blanks - cells.filter((n) => !n).length;

  function feedback() {
    if (active < 0) return ar ? "اكتملت اللوحة!" : "Every square is filled!";
    if (miss) return ar ? "جرّبي رقماً آخر" : "Try another number";
    if (hint)
      return ar ? `ضعي ${solution[active]} في خانة القلب` : `Put ${solution[active]} on the heart`;
    return ar ? "اختاري رقماً لخانة القلب" : "Fill the heart square";
  }

  function select(index: number) {
    setActive(index);
    setHint(false);
    setMiss(0);
  }

  function fill(digit: number) {
    if (active < 0) return;
    if (solution[active] !== digit) {
      setMiss(digit);
      sound("miss");
      return;
    }
    const next = [...cells];
    next[active] = digit;
    setCells(next);
    const after = next.indexOf(0, active + 1);
    const index = after < 0 ? next.indexOf(0) : after;
    select(index);
    if (index === -1) win();
    else {
      // The filled square becomes a label. Move keyboard focus before
      // replacing the button so players can keep typing.
      if (board.current?.contains(document.activeElement)) {
        const button = board.current.children[index];
        if (button instanceof HTMLButtonElement) button.focus({ preventScroll: true });
      }
      sound("match");
    }
  }

  function typeDigit(e: KeyboardEvent<HTMLDivElement>) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const symbols = keys.find((set) => set.includes(e.key));
    if (symbols) {
      e.preventDefault();
      fill(symbols.indexOf(e.key) + 1);
    }
  }

  return (
    <div className="pn-game pn-sudoku" onKeyDown={typeDigit}>
      <p className="pn-guide">
        {ar
          ? "استخدمي الأرقام من 1 إلى 4 مرة واحدة في كل صف وعمود ومربّع."
          : "Use 1–4 once in each row, column and 2×2 box."}
      </p>
      <div className="pn-desk">
        <div className="pn-grid" dir="ltr" ref={board}>
          {cells.map((digit, i) => {
            const position = ar
              ? `صف ${1 + Math.floor(i / 4)}، عمود ${1 + (i % 4)}`
              : `Row ${1 + Math.floor(i / 4)}, column ${1 + (i % 4)}`;
            return digit ? (
              <span key={i} data-clue={!!grid[i]}>
                {digit}
              </span>
            ) : (
              <button
                type="button"
                key={i}
                aria-label={position}
                aria-pressed={i === active}
                onClick={() => {
                  select(i);
                  sound("tap");
                }}
              >
                {i === active && <Heart aria-hidden fill="currentColor" />}
              </button>
            );
          })}
        </div>
        <div className="pn-keypad">
          <div className="pn-tools">
            <span>
              {ar ? "الخانات" : "Filled"}{" "}
              <bdi>
                {filled} / {blanks}
              </bdi>
            </span>
            <button
              type="button"
              className="pn-hint"
              disabled={active < 0}
              aria-pressed={hint}
              onClick={() => {
                setHint(!hint);
                setMiss(0);
                sound("flip");
              }}
            >
              <Lightbulb size={17} aria-hidden />
              {ar ? "تلميح" : "Hint"}
            </button>
          </div>
          <div className="pn-digits" dir="ltr">
            {[1, 2, 3, 4].map((n) => (
              <button
                type="button"
                key={n}
                onClick={() => fill(n)}
                data-hint={hint && n === solution[active]}
                data-miss={miss === n}
              >
                {n}
              </button>
            ))}
          </div>
          <p role="status">{feedback()}</p>
        </div>
      </div>
    </div>
  );
}
