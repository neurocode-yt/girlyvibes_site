import { useRef, useState, type PointerEvent, type RefObject, type MouseEvent } from "react";
import { Check, Heart, Star } from "lucide-react";
import { Sprite } from "./Food";
import { ingredients, type Ingredient, type Action, type Heat } from "./recipes";

type Point = { x: number; y: number };

function localPoint(point: Point, target: HTMLElement) {
  const box = target.getBoundingClientRect();
  return {
    x: ((point.x - box.left) / box.width) * 100,
    y: ((point.y - box.top) / box.height) * 100,
  };
}

function stagePoint(event: PointerEvent | MouseEvent, target: HTMLElement) {
  return localPoint({ x: event.clientX, y: event.clientY }, target);
}

type TrayProps = {
  ar: boolean;
  items: Ingredient[];
  used?: Ingredient[];
  selected?: Ingredient;
  hint?: Ingredient;
  surface: RefObject<HTMLButtonElement | null>;
  choose: (item: Ingredient, at?: Point) => void;
};

// Native drag-and-drop is unavailable in some mobile browsers. Pointer capture
// also lets a player change their mind by releasing outside the work surface.
export function Tray({ ar, items, used, selected, hint, surface, choose }: TrayProps) {
  const origin = useRef<{ pointer: number; start: Point; dragged: boolean } | null>(null);
  const [ghost, setGhost] = useState<{ item: Ingredient; at: Point; over: boolean }>();
  const skipClick = useRef(false);
  const tray = useRef<HTMLDivElement>(null);
  function drag(event: PointerEvent<HTMLButtonElement>, item: Ingredient) {
    const gesture = origin.current;
    if (!gesture || gesture.pointer !== event.pointerId || !surface.current || !tray.current)
      return;
    const at = { x: event.clientX, y: event.clientY };
    if (!gesture.dragged && Math.hypot(at.x - gesture.start.x, at.y - gesture.start.y) < 6) return;
    gesture.dragged = true;
    const point = localPoint(at, surface.current);
    const over = point.x >= 0 && point.x <= 100 && point.y >= 0 && point.y <= 100;
    setGhost({ item, at: localPoint(at, tray.current), over });
    surface.current.toggleAttribute("data-hover", over);
    return over ? point : undefined;
  }
  function release() {
    origin.current = null;
    setGhost(undefined);
    surface.current?.removeAttribute("data-hover");
  }
  return (
    <div className="mk-tray" ref={tray}>
      {items.map((item) => {
        const added = used?.includes(item);
        return (
          <button
            key={item}
            type="button"
            className="mk-option"
            data-item={item}
            data-hint={hint === item}
            disabled={added}
            aria-pressed={selected ? selected === item : undefined}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              skipClick.current = false;
              origin.current = {
                pointer: event.pointerId,
                start: { x: event.clientX, y: event.clientY },
                dragged: false,
              };
            }}
            onPointerMove={(event) => drag(event, item)}
            onPointerCancel={release}
            onLostPointerCapture={release}
            onPointerUp={(event) => {
              if (origin.current?.pointer !== event.pointerId) return;
              const location = drag(event, item);
              skipClick.current = origin.current.dragged;
              release();
              if (location) choose(item, location);
            }}
            onClick={(event) => {
              if (!event.detail || !skipClick.current) choose(item);
              skipClick.current = false;
            }}
          >
            <span className="mk-option-art">
              <Sprite name={item} />
              {added && <Check size={20} strokeWidth={3.5} aria-hidden />}
            </span>
            <span>{ingredients[item][ar ? 1 : 0]}</span>
          </button>
        );
      })}
      {ghost && (
        <span
          className="mk-ghost"
          data-over={ghost.over}
          style={{
            left: ghost.at.x + "%",
            top: ghost.at.y + "%",
          }}
        >
          <Sprite name={ghost.item} />
        </span>
      )}
    </div>
  );
}

function distance(action: Action, from: Point, to: Point) {
  const dx = to.x - from.x,
    dy = to.y - from.y;
  switch (action) {
    case "whisk":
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
  const gesture = useRef<{ id: number; last: Point; amount: number } | null>(null);
  const [units, setUnits] = useState(0);
  const skipClick = useRef(false);
  function start(event: PointerEvent<HTMLButtonElement>) {
    skipClick.current = false;
    if (!action || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      id: event.pointerId,
      last: stagePoint(event, event.currentTarget),
      amount: 0,
    };
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const g = gesture.current;
    if (!g || !action || g.id !== event.pointerId) return;
    const point = stagePoint(event, event.currentTarget);
    const clamp = (value: number) => Math.min(1, Math.max(-1, value));
    const target = event.currentTarget;
    target.style.setProperty(
      "--tool-x",
      (action === "roll" ? 0 : clamp((point.x - 50) / 20) * 32) + "%",
    );
    target.style.setProperty("--tool-y", clamp((point.y - 51) / 20) * 15 + "%");
    g.amount += distance(action, g.last, point);
    g.last = point;
    setUnits(g.amount);
  }
  function reset(event: PointerEvent<HTMLButtonElement>) {
    gesture.current = null;
    event.currentTarget.style.removeProperty("--tool-x");
    event.currentTarget.style.removeProperty("--tool-y");
    setUnits(0);
  }
  function finish(event: PointerEvent<HTMLButtonElement>) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    move(event);
    if (g.amount >= 0.45) {
      skipClick.current = true;
      apply(Math.max(1, Math.round(g.amount)));
    }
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

const heatNames = {
  bake: ["Take out", "أخرجيها"],
  grill: ["Turn over", "قلّبي"],
  flip: ["Flip", "اقلبي"],
};

export function HeatControl({
  ar,
  action,
  retries,
  check,
}: {
  ar: boolean;
  action: Heat;
  retries: number;
  check: (hit: boolean) => void;
}) {
  const target = useRef<HTMLSpanElement>(null);
  const pointer = useRef<HTMLSpanElement>(null);
  function stop() {
    // Score the position the player can actually see, even on a slow device.
    const zone = target.current!.getBoundingClientRect();
    const heart = pointer.current!.getBoundingClientRect();
    const middle = heart.left + heart.width / 2;
    check(middle >= zone.left - 2 && middle <= zone.right + 2);
  }
  return (
    <div className="mk-heat" data-help={retries >= 3}>
      <span className="mk-meter" aria-hidden="true">
        <span
          ref={target}
          className="mk-zone"
          style={{ width: Math.min(63, 32 + retries * 10) + "%" }}
        >
          <Star size={19} fill="currentColor" />
        </span>
        <span
          className="mk-pointer"
          ref={pointer}
          style={{ animationDuration: Math.min(2.6, 1.42 + retries * 0.37) + "s" }}
        >
          <Heart fill="currentColor" strokeWidth={2.5} />
        </span>
      </span>
      <button className="mk-primary" type="button" data-action="heat" onClick={stop}>
        <Sprite name={action === "bake" ? "mitt" : "pan"} />
        {heatNames[action][ar ? 1 : 0]}
      </button>
    </div>
  );
}
