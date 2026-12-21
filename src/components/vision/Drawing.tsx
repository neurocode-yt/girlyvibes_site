import { useRef, type PointerEvent } from "react";
import { clamp, type Piece, type PenStyle } from "./model";

type Point = [number, number];
type Props = { pen: PenStyle; w: number; h: number; finish: (piece: Piece) => void };

export function Drawing({ pen, w, h, finish }: Props) {
  const stroke = useRef<{ id: number; points: Point[] } | undefined>(undefined);
  function point(e: PointerEvent<HTMLCanvasElement>): Point {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      clamp(((e.clientX - r.left) * w) / r.width, 0, w),
      clamp(((e.clientY - r.top) * h) / r.height, 0, h),
    ];
  }
  function end(e: PointerEvent<HTMLCanvasElement>) {
    if (stroke.current?.id !== e.pointerId) return;
    const { points } = stroke.current;
    stroke.current = undefined;
    e.currentTarget.getContext("2d")!.clearRect(0, 0, w * 2, h * 2);
    if (e.type !== "pointerup") return;
    if (points.length === 1) points.push([points[0][0] + 0.01, points[0][1]]);
    const xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1]);
    const x = Math.min(...xs) - pen.size,
      y = Math.min(...ys) - pen.size;
    const width = Math.max(...xs) + pen.size - x,
      height = Math.max(...ys) + pen.size - y;
    finish({
      id: crypto.randomUUID(),
      x: x + width / 2,
      y: y + height / 2,
      width,
      height,
      angle: 0,
      content: {
        kind: "sketch",
        ...pen,
        w: width,
        h: height,
        points: points.map((p) => [p[0] - x, p[1] - y]),
      },
    });
  }
  return (
    <canvas
      className="vb-draw"
      width={2 * w}
      height={2 * h}
      onPointerDown={(e) => {
        e.stopPropagation();
        if (stroke.current || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        stroke.current = { id: e.pointerId, points: [point(e)] };
      }}
      onPointerMove={(e) => {
        if (stroke.current?.id !== e.pointerId) return;
        const points = stroke.current.points;
        const next = point(e);
        const c = e.currentTarget.getContext("2d")!;
        c.setTransform(2, 0, 0, 2, 0, 0);
        c.strokeStyle = pen.color;
        c.lineCap = "round";
        c.lineWidth = pen.size;
        c.beginPath();
        c.moveTo(...points[points.length - 1]);
        c.lineTo(...next);
        c.stroke();
        points.push(next);
      }}
      onPointerUp={end}
      onLostPointerCapture={end}
    />
  );
}
