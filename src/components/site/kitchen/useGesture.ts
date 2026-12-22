import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import type { Action } from "./recipes";

export type Point = { x: number; y: number };

export function localPoint(point: Point, target: HTMLElement) {
  const box = target.getBoundingClientRect();
  return {
    x: ((point.x - box.left) / box.width) * 100,
    y: ((point.y - box.top) / box.height) * 100,
  };
}

function distance(action: Action, from: Point, to: Point) {
  const dx = to.x - from.x,
    dy = to.y - from.y;
  switch (action) {
    case "whisk":
    case "pipe":
    case "mix": {
      const before = Math.atan2(from.y - 51, from.x - 50);
      const after = Math.atan2(to.y - 51, to.x - 50);
      if (Math.hypot(to.x - 50, to.y - 51) < 5) return 0;
      // One turn of the whisk equals two strokes. Crossing ±π is continuous.
      const angle = Math.atan2(Math.sin(after - before), Math.cos(after - before));
      return Math.min(0.5, Math.abs(angle) / Math.PI);
    }
    case "roll":
      return Math.abs(dy) / 24;
    case "wrap":
      return Math.abs(dx) / 33;
    default:
      return Math.hypot(dx, dy) / 32;
  }
}

export function useGesture(action: Action | undefined, apply: (units: number) => void) {
  const gesture = useRef<{ id: number; last: Point; amount: number; travel: number } | null>(null);
  const [units, setUnits] = useState(0);
  const skipClick = useRef(false);
  function start(event: PointerEvent<HTMLButtonElement>) {
    skipClick.current = false;
    if (!action || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      id: event.pointerId,
      last: localPoint({ x: event.clientX, y: event.clientY }, event.currentTarget),
      amount: 0,
      travel: 0,
    };
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const g = gesture.current;
    if (!g || !action || g.id !== event.pointerId) return;
    const point = localPoint({ x: event.clientX, y: event.clientY }, event.currentTarget);
    const clamp = (value: number) => Math.min(1, Math.max(-1, value));
    const target = event.currentTarget;
    target.style.setProperty(
      "--tool-x",
      (action === "roll" ? 0 : clamp((point.x - 50) / 20) * 32) + "%",
    );
    target.style.setProperty("--tool-y", clamp((point.y - 51) / 20) * 15 + "%");
    g.amount += distance(action, g.last, point);
    g.travel += Math.hypot(point.x - g.last.x, point.y - g.last.y);
    g.last = point;
    setUnits(g.amount);
  }
  function reset(event: PointerEvent<HTMLButtonElement>) {
    if (gesture.current?.id !== event.pointerId) return;
    gesture.current = null;
    event.currentTarget.style.removeProperty("--tool-x");
    event.currentTarget.style.removeProperty("--tool-y");
    setUnits(0);
  }
  function finish(event: PointerEvent<HTMLButtonElement>) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    move(event);
    // A sideways drag on the rolling pin isn't a tap, even if it didn't earn a stroke.
    skipClick.current = g.travel > 4 || g.amount >= 0.45;
    if (g.amount >= 0.45) apply(Math.max(1, Math.round(g.amount)));
    reset(event);
  }
  return {
    units,
    click(event: MouseEvent<HTMLButtonElement>) {
      if (event.detail && skipClick.current) return;
      if (action) apply(1);
    },
    events: {
      onPointerDown: start,
      onPointerMove: move,
      onPointerUp: finish,
      onPointerCancel: reset,
      onLostPointerCapture: reset,
    },
  };
}
