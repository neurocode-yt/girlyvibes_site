import { useRef, useState, type PointerEvent, type RefObject } from "react";
import { Check, Heart, Star } from "lucide-react";
import { Sprite } from "./Food";
import { ingredients, type Ingredient, type Heat } from "./recipes";
import { localPoint, type Point } from "./useGesture";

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
  const pressed = useRef<boolean>(undefined);
  function inZone() {
    const zone = target.current!.getBoundingClientRect();
    const heart = pointer.current!.getBoundingClientRect();
    const middle = heart.left + heart.width / 2;
    return middle >= zone.left - 2 && middle <= zone.right + 2;
  }
  return (
    <div className="mk-heat" data-help={retries >= 3}>
      <span className="mk-meter" aria-hidden="true">
        <span
          ref={target}
          className="mk-zone"
          style={{ width: Math.min(65, 35 + retries * 10) + "%" }}
        >
          <Star size={19} fill="currentColor" />
        </span>
        <span
          className="mk-pointer"
          ref={pointer}
          style={{ animationDuration: Math.min(2.6, 1.8 + retries * 0.35) + "s" }}
        >
          <Heart fill="currentColor" strokeWidth={2.5} />
        </span>
      </span>
      <button
        className="mk-primary"
        type="button"
        data-action="heat"
        onPointerDown={(e) => {
          // Judge a tap when the finger lands, even if the release takes longer.
          if (e.isPrimary && e.button === 0) pressed.current = inZone();
        }}
        onPointerCancel={() => {
          pressed.current = undefined;
        }}
        onClick={(e) => {
          check(e.detail ? (pressed.current ?? inZone()) : inZone());
          pressed.current = undefined;
        }}
      >
        <Sprite name={action === "bake" ? "mitt" : "pan"} />
        {heatNames[action][ar ? 1 : 0]}
      </button>
    </div>
  );
}
