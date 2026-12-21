import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { RotateCw, MoveDiagonal2 } from "lucide-react";
import { formats, move, resize, photos, type Piece, type Board } from "./model";
import { Drawing } from "./Drawing";
import type { PenStyle } from "./model";
import { prepare } from "./local";
import { paint } from "./paint";

type Tool = "move" | "rotate" | "resize";
type Drag = { id: number; tool: Tool; start: Piece; dx: number; dy: number };
type Props = {
  board: Board;
  pen?: PenStyle;
  finish: (p: Piece) => void;
  canvas: RefObject<HTMLCanvasElement | null>;
  ar: boolean;
  active?: string;
  select: (piece?: Piece) => void;
  change: (piece: Piece) => void;
  remove: () => void;
  onReady: (state: "ready" | "loading" | "error") => void;
};

export function Stage({
  pen,
  finish,
  board,
  ar,
  active,
  select,
  change,
  remove,
  canvas,
  onReady,
}: Props) {
  const images = useRef(new Map<string, HTMLImageElement>());
  const drag = useRef<Drag | null>(null);
  const [preview, setPreview] = useState<Piece>();
  const [w, h] = formats[board.format];
  const pieces = preview
    ? board.pieces.map((p) => (p.id === preview.id ? preview : p))
    : board.pieces;
  const t = (en: string, arabic: string) => (ar ? arabic : en);

  useEffect(() => {
    let cancelled = false;
    onReady("loading");
    prepare(board, images.current)
      .then(() => {
        if (cancelled || !canvas.current) return;
        paint(canvas.current, board, images.current);
        onReady("ready");
      })
      .catch(() => {
        if (!cancelled) onReady("error");
      });
    return () => {
      cancelled = true;
    };
  }, [board, canvas, onReady]);

  useEffect(() => {
    if (!preview) return;
    const frame = requestAnimationFrame(() => {
      if (canvas.current) paint(canvas.current, { ...board, pieces }, images.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [preview, canvas, board, pieces]);

  function coords(e: PointerEvent, start: Piece) {
    const r = canvas.current!.getBoundingClientRect();
    return {
      dx: ((e.clientX - r.left) * w) / r.width - start.x,
      dy: ((e.clientY - r.top) * h) / r.height - start.y,
    };
  }
  function begin(e: PointerEvent, p: Piece, tool: Tool) {
    e.stopPropagation();
    if (drag.current || e.button !== 0) return;
    select(p);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { start: p, tool, id: e.pointerId, ...coords(e, p) };
  }
  function transform(e: PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const { start, tool } = d;
    const { dx, dy } = coords(e, start);
    if (tool === "resize")
      return resize(start, Math.hypot(dx, dy) / Math.max(1, Math.hypot(d.dx, d.dy)));
    if (tool === "rotate")
      return {
        ...start,
        angle: start.angle + ((Math.atan2(dy, dx) - Math.atan2(d.dy, d.dx)) * 180) / Math.PI,
      };
    const snap = (n: number, center: number) =>
      Math.abs(n - center) < 6 && !e.altKey ? center : n;
    return move(
      start,
      snap(start.x + dx - d.dx, w / 2),
      snap(start.y + dy - d.dy, h / 2),
      board.format,
    );
  }
  return (
    <div
      className="vb-stage"
      dir="ltr"
      style={{
        aspectRatio: w / h,
        maxWidth:
          "min(100%, " +
          (h > w ? 460 : w === h ? 650 : 1050) +
          "px, max(310px, " +
          (w / h) * 71 +
          "svh))",
      }}
      onPointerDown={() => select()}
      onPointerMove={(e) => {
        const p = transform(e);
        if (p) setPreview(p);
      }}
      onPointerUp={(e) => {
        const piece = transform(e);
        if (!piece) return;
        drag.current = null;
        setPreview(undefined);
        if (preview) change(piece);
      }}
      onLostPointerCapture={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        drag.current = null;
        setPreview(undefined);
        if (canvas.current) paint(canvas.current, board, images.current);
      }}
    >
      <canvas ref={canvas} aria-label={t("Vision board", "لوحة الأحلام")} />
      {preview && drag.current?.tool === "move" && (
        <>
          {preview.x === w / 2 && <span className="vb-guide vb-v" />}
          {preview.y === h / 2 && <span className="vb-guide vb-h" />}
        </>
      )}
      {pen && <Drawing {...{ pen, finish, w, h }} />}
      {!pen &&
        pieces.map((p) => {
          const { content } = p;
          const label =
            content.kind === "photo"
              ? typeof content.source === "number"
                ? photos[content.source][ar ? 1 : 0]
                : t("Your photo", "صورتكِ")
              : content.kind === "text"
                ? content.value
                : content.kind === "sketch"
                  ? t("Drawing", "رسم")
                  : t("Sticker", "ملصق") + " " + content.art;
          return (
            <div
              hidden={p.locked}
              key={p.id}
              className="vb-piece"
              data-selected={p.id === active}
              style={{
                left: (p.x / w) * 100 + "%",
                top: (p.y / h) * 100 + "%",
                width: (p.width / w) * 100 + "%",
                height: (p.height / h) * 100 + "%",
                transform: "translate(-50%,-50%) rotate(" + p.angle + "deg)",
              }}
            >
              <button
                className="vb-hit"
                aria-label={label || t("Text", "نص")}
                aria-pressed={active === p.id}
                onPointerDown={(e) => begin(e, p, "move")}
                onClick={() => select(p)}
                onKeyDown={(e) => {
                  if (active !== p.id) return;
                  const step = e.shiftKey ? 20 : 4;
                  const dx = e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0;
                  const dy = e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0;
                  if (dx || dy) {
                    e.preventDefault();
                    change(move(p, p.x + dx, p.y + dy, board.format));
                  }
                  if (e.key === "Delete" || e.key === "Backspace") {
                    e.preventDefault();
                    remove();
                  }
                }}
              />
              {active === p.id && (
                <>
                  <button
                    className="vb-handle vb-spin"
                    aria-label={t("Rotate", "تدوير")}
                    onPointerDown={(e) => begin(e, p, "rotate")}
                    onClick={(e) => {
                      if (!e.detail) change({ ...p, angle: p.angle + 15 });
                    }}
                  >
                    <RotateCw size={16} />
                  </button>
                  <button
                    className="vb-handle vb-size"
                    aria-label={t("Resize", "تغيير الحجم")}
                    onPointerDown={(e) => begin(e, p, "resize")}
                    onClick={(e) => {
                      if (!e.detail) change(resize(p, 1.1));
                    }}
                  >
                    <MoveDiagonal2 size={17} />
                  </button>
                </>
              )}
            </div>
          );
        })}
    </div>
  );
}
