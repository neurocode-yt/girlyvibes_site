import { useRef, useState, type PointerEvent } from "react";
import { Lightbulb, Check } from "lucide-react";
import { shuffle, type GameProps } from "./play";

const scenes = [
  ["Tea party", "حفلة الشاي"],
  ["Bunny ride", "جولة الأرنب"],
  ["Moonlight", "ضوء القمر"],
  ["Puppy picnic", "نزهة الجرو"],
];

function artwork(scene: number, part = 0, side = 1) {
  // One atlas holds four square paintings. Inset each edge by a pixel
  // so that interpolation never pulls a color from a neighboring picture.
  const span = 625 / side;
  const x = (scene % 2) * 627 + 1 + (part % side) * span;
  const y = Math.floor(scene / 2) * 627 + 1 + Math.floor(part / side) * span;
  return {
    backgroundSize: (1254 / span) * 100 + "%",
    backgroundPosition: (100 * x) / (1254 - span) + "% " + (100 * y) / (1254 - span) + "%",
  };
}

function scrambled(count: number) {
  const ids = Array.from({ length: count }, (_, i) => i);
  const tiles = shuffle(ids);
  // Keep every tile in play at the start.
  tiles.forEach((part, i) => {
    if (part === i) {
      const j = (i + 1) % count;
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
  });
  return tiles;
}

export function Pictures({ ar, level, win, sound }: GameProps) {
  const side = level + 2;
  const [tiles, setTiles] = useState(() => scrambled(side * side));
  const [scene, setScene] = useState(() => Math.floor(Math.random() * scenes.length));
  const [picked, pick] = useState<number>();
  const [hint, setHint] = useState(false);
  const completed = tiles.filter((part, i) => i === part).length;
  const drag = useRef<{ index: number; x: number; y: number; pointer: number }>(undefined);
  const skipClick = useRef(false);

  function swap(a: number, b: number) {
    const next = tiles.slice();
    [next[a], next[b]] = [tiles[b], tiles[a]];
    setTiles(next);
    pick(undefined);
    if (next.every((part, i) => i === part)) win();
    else sound(next[a] === a || next[b] === b ? "match" : "flip");
  }

  function follow(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) < 6 && !skipClick.current) return;
    skipClick.current = true;
    const tile = event.currentTarget;
    tile.classList.add("pk-floating");
    tile.style.translate = dx + "px " + dy + "px";
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId) return;
    drag.current = undefined;
    const tile = event.currentTarget;
    tile.classList.remove("pk-floating");
    tile.style.translate = "";
    if (event.type !== "pointerup" || !skipClick.current) return;
    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLButtonElement>("[data-piece]");
    if (!target || target.disabled) return;
    const b = Number(target.dataset.piece);
    if (start.index !== b) swap(start.index, b);
  }

  return (
    <div className="pk-art">
      <p className="pk-guide">
        {ar
          ? "اختاري قطعتين لتبديلهما أو اسحبي إحداهما إلى الأخرى."
          : "Tap two tiles or drag one onto another to swap them."}
      </p>
      <div className="pk-paint">
        <div
          className="pk-puzzle"
          dir="ltr"
          style={{ gridTemplateColumns: "repeat(" + side + ", 1fr)" }}
          data-solved={completed === tiles.length}
        >
          {tiles.map((part, i) => (
            <button
              type="button"
              key={i}
              data-piece={i}
              data-part={part}
              aria-label={
                (ar ? "قطعة " : "Piece ") +
                (part + 1) +
                (ar ? " في الخانة " : " in spot ") +
                (i + 1)
              }
              aria-pressed={picked === i}
              disabled={part === i}
              style={artwork(scene, part, side)}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                skipClick.current = false;
                drag.current = {
                  index: i,
                  x: event.clientX,
                  y: event.clientY,
                  pointer: event.pointerId,
                };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={follow}
              onPointerUp={release}
              onPointerCancel={release}
              onLostPointerCapture={release}
              onClick={(event) => {
                if (event.detail && skipClick.current) return;
                if (picked === undefined || picked === i) {
                  pick(picked === i ? undefined : i);
                  sound("tap");
                } else swap(picked, i);
              }}
            >
              {completed !== tiles.length &&
                (part === i ? <Check aria-hidden size={17} /> : hint && <b>{part + 1}</b>)}
            </button>
          ))}
        </div>
        <div className="pk-gallery">
          <span
            className="pk-example"
            role="img"
            aria-label={scenes[scene][ar ? 1 : 0]}
            style={artwork(scene)}
          />
          <div className="pk-options">
            <div className="pk-scenes">
              {scenes.map((names, i) => (
                <button
                  key={i}
                  type="button"
                  style={artwork(i)}
                  aria-label={names[ar ? 1 : 0]}
                  aria-pressed={scene === i}
                  onClick={() => {
                    sound("tap");
                    setScene(i);
                    pick(undefined);
                  }}
                />
              ))}
            </div>
            <div className="pk-count">
              <bdi role="status">
                {completed} / {tiles.length}
              </bdi>
              <button
                type="button"
                aria-pressed={hint}
                onClick={() => {
                  setHint(!hint);
                  sound("tap");
                }}
              >
                <Lightbulb size={17} aria-hidden />
                {ar ? "أرقام" : "Numbers"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
