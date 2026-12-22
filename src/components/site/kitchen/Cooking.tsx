import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Heart,
  RotateCcw,
  Star,
  Undo2,
} from "lucide-react";
import { PookieCoin } from "../Pookies";
import type { useSounds } from "../boba/sounds";
import {
  actions,
  ingredients,
  names,
  recipes,
  targetCount,
  type Action,
  type Dish,
  type Ingredient,
  type Step,
  type Words,
} from "./recipes";
import { maxGarnishes, reward, stars, takeTurn, type Play, type Round } from "./progress";
import { HeatControl, Tray } from "./controls";
import { localPoint, useGesture } from "./useGesture";
import { Sprite, WorkspaceFood } from "./Food";

const gestures: Record<Action, Words> = {
  whisk: ["Stir in circles", "حرّكي الخفّاقة بشكل دائري"],
  mix: ["Swirl the pastry in butter", "قلّبي الكنافة بالزبدة"],
  roll: ["Roll up and down", "حرّكي النشّابة لأعلى وأسفل"],
  knead: ["Press the dough", "اعجني العجينة"],
  shape: ["Press into the mold", "اضغطي العجينة في القالب"],
  spread: ["Spread the za’atar", "افردي الزعتر على العجينة"],
  press: ["Press the layers down", "اضغطي طبقات الكنافة"],
  wrap: ["Swipe to roll it up", "اسحبي للفّ الشاورما"],
  pipe: ["Swirl on the icing", "وزّعي الكريمة بحركة دائرية"],
};

export function Rating({ value, ar }: { value: number; ar: boolean }) {
  return (
    <span
      className="mk-rating"
      role="img"
      aria-label={value + (ar ? " من ٣ نجوم" : " out of 3 stars")}
    >
      {[1, 2, 3].map((n) => (
        <Star key={n} aria-hidden data-filled={n <= value} fill="currentColor" />
      ))}
    </span>
  );
}

function Guide({
  ar,
  step,
  round,
  alert,
  release,
}: {
  ar: boolean;
  step: Step;
  round: Round;
  alert: boolean;
  release: boolean;
}) {
  const lang = ar ? 1 : 0;
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  if (round.served)
    return (
      <>
        <Rating ar={ar} value={stars(round)} />
        <strong>
          {stars(round) === 3
            ? t("Just perfect!", "ولا أروع!")
            : t("Looks delicious!", "شكلها شهي!")}
        </strong>
        <span className="mk-prize">
          <PookieCoin />
          <bdi>+{reward(round)}</bdi> {t("Pookies", "بوكيز")}
        </span>
      </>
    );
  switch (step.kind) {
    case "add": {
      const goal = step.items[round.count];
      return (
        <>
          <strong>
            {ar ? "أضيفي " + ingredients[goal][1] : "Add " + ingredients[goal][0].toLowerCase()}
          </strong>
          <span className="mk-list">
            {step.items.map((id, i) => (
              <span key={id} data-used={i < round.count} data-current={i === round.count}>
                <Sprite name={id} />
                {i < round.count && <Check aria-hidden strokeWidth={3} />}
              </span>
            ))}
          </span>
          <small>
            {alert
              ? t("Try the pink one", "جرّبي المكوّن المحدّد بالوردي")
              : t("Tap or drag it over", "اضغطي أو اسحبي المكوّن")}
          </small>
        </>
      );
    }
    case "move":
      return (
        <>
          <strong>{gestures[step.action][lang]}</strong>
          <small>
            {release
              ? t("All done! Let go", "أحسنتِ! ارفعي إصبعكِ")
              : t("Or tap the button below", "أو اضغطي الزر بالأسفل")}
          </small>
        </>
      );
    case "heat":
      return (
        <>
          <strong>
            {alert
              ? t("Try again!", "حاولي مرة أخرى!")
              : step.action === "flip"
                ? t("Flip the pancakes", "اقلبي البان كيك")
                : step.action === "grill"
                  ? t("Grill until golden", "حمّريها على النار")
                  : t("Time to bake!", "حان وقت الخَبز!")}
          </strong>
          <small>
            {t(
              "Tap when the heart reaches the green zone",
              "اضغطي عندما يصل القلب إلى المنطقة الخضراء",
            )}
          </small>
          {step.action === "flip" && <bdi>{round.count} / 3</bdi>}
        </>
      );
    case "decorate":
      return (
        <>
          <strong>{t("Make it yours!", "لمستكِ الأخيرة!")}</strong>
          <small>
            {round.garnishes.length === maxGarnishes
              ? t("All dressed up! Undo or serve.", "اكتملت الزينة! تراجعي أو قدّمي الطبق.")
              : t(
                  "Pick a topping and tap the plate, or serve now.",
                  "اختاري زينة واضغطي على الطبق، أو قدّميه الآن.",
                )}
          </small>
        </>
      );
  }
}

function MotionMeter({
  action,
  ar,
  progress,
  tap,
}: {
  action: Action;
  ar: boolean;
  progress: number;
  tap: () => void;
}) {
  return (
    <div className="mk-motion">
      <div className="mk-hearts" aria-hidden>
        {Array.from({ length: action === "wrap" ? 3 : 4 }, (_, i) => (
          <Heart key={i} fill="currentColor" data-filled={i + 1 <= Math.round(progress)} />
        ))}
      </div>
      <button type="button" className="mk-primary" data-action="move" onClick={tap}>
        {actions[action][ar ? 1 : 0]} <ChevronRight aria-hidden />
      </button>
    </div>
  );
}

type Animation = { kind: string; prior: Round; finishing?: boolean; duration: number };
type Props = {
  ar: boolean;
  dish: Dish;
  round: Round;
  audio: ReturnType<typeof useSounds>;
  back: () => void;
};

function feedback(step: Step, prior: Round, event: Play): Animation | undefined {
  if (event.type === "add" && step.kind === "add") {
    if (step.items[prior.count] !== event.item) return { kind: "oops", prior, duration: 300 };
    if (prior.count + 1 === step.items.length)
      return { kind: "drop", prior, duration: 350, finishing: true };
  }
  if (event.type === "heat" && step.kind === "heat") {
    if (!event.hit) return { kind: "oops", prior, duration: 300 };
    return { kind: step.action, prior, duration: 470 };
  }
  if (event.type === "move" && prior.count + event.units >= targetCount(step)) {
    return { kind: "tap", prior, duration: 280, finishing: true };
  }
}

export function Cooking({ ar, dish, round, audio, back }: Props) {
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const [motion, setMotion] = useState<Animation>();
  const [warning, setWarning] = useState(false);
  const [garnish, setGarnish] = useState<Ingredient>();
  const [failed, setFailed] = useState(false);
  const surface = useRef<HTMLButtonElement>(null);
  const pending = useRef(false);
  const { sound, voice } = audio;
  const page = motion?.prior ?? round;
  const steps = recipes[dish];
  const step = steps[page.stage];
  const total = targetCount(step);
  const selected = step.kind === "decorate" ? (garnish ?? step.toppings[0]) : undefined;
  useEffect(() => {
    if (!motion || motion.prior.revision === round.revision) return;
    const timer = window.setTimeout(() => setMotion(undefined), motion.duration);
    return () => clearTimeout(timer);
  }, [motion, round.revision]);

  async function act(event: Play) {
    if (motion || pending.current) return;
    pending.current = true;
    setFailed(false);
    // Pin the current station before the shared wallet publishes its new step.
    // Otherwise the next tool can flash on screen before the previous action ends.
    const effect = feedback(step, round, event);
    setMotion(effect);
    try {
      const changed = await takeTurn(dish, round.revision, event);
      if (!changed) {
        setMotion(undefined);
        return;
      }
      if (effect?.kind === "oops") {
        setWarning(true);
        sound("oops");
        return;
      }
      setWarning(false);
      if (event.type === "serve") {
        sound("cash");
        voice(stars(round) === 3 ? "perfect" : "love");
      } else if (event.type === "heat" && step.kind === "heat") {
        sound(step.action === "bake" ? "oven" : "flip");
      } else if (event.type === "move" && step.kind === "move") {
        const stirring = step.action === "mix" || step.action === "whisk";
        sound(effect ? "serve" : stirring ? "whisk" : "tap");
      } else if (event.type === "add") {
        const liquid = ["oil", "milk", "syrup", "sauce"].includes(event.item);
        sound(
          step.kind === "add" && step.station === "pan" && !liquid
            ? "sizzle"
            : liquid
              ? "pour"
              : "tap",
        );
      } else {
        if (event.type === "restart") {
          audio.stopVoice();
          setGarnish(undefined);
        }
        sound("tap");
      }
    } catch {
      setMotion(undefined);
      setFailed(true);
    } finally {
      pending.current = false;
    }
  }

  const gesture = useGesture(
    step.kind === "move" ? step.action : undefined,
    (units) => void act({ type: "move", units }),
  );
  const progress = motion?.finishing ? total : Math.min(total, page.count + gesture.units);
  function choose(item: Ingredient, at?: { x: number; y: number }) {
    if (step.kind === "add") {
      void act({ type: "add", item });
      return;
    }
    setGarnish(item);
    if (at) {
      // Keep the center of every garnish on the food or on its plate.
      const x = Math.max(20, Math.min(80, at.x));
      const flat = dish === "pizza" || dish === "manoushe" || dish === "maamoul";
      const top = flat ? 53 : 35;
      const y = Math.max(
        top + Math.abs(x - 50) * (flat ? 0.34 : 0.7),
        Math.min(83 - Math.abs(x - 50) * 0.35, at.y),
      );
      void act({ type: "place", mark: { item, x: Math.round(x), y: Math.round(y) } });
    } else sound("tap");
  }

  return (
    <div
      className="mk-play"
      data-dish={dish}
      data-kind={page.served ? "served" : step.kind}
      data-stage={page.stage}
      data-count={page.count}
      data-busy={!!motion}
    >
      <div className="mk-step">
        <Sprite name={dish} />
        <div>
          <strong>{names[dish][ar ? 1 : 0]}</strong>
          <div className="mk-track">
            <span>
              {page.served ? t("Served!", "تم التقديم!") : t("Step ", "الخطوة ")}
              {!page.served && (
                <bdi>
                  {page.stage + 1}/{steps.length}
                </bdi>
              )}
            </span>
            <span aria-hidden>
              {steps.map((_, i) => (
                <i data-done={i <= page.stage} key={i} />
              ))}
            </span>
          </div>
        </div>
      </div>
      <div className="mk-note" data-alert={warning} aria-live="polite" aria-atomic="true">
        {failed ? (
          <strong>{t("Please try that again.", "حاولي مرة أخرى.")}</strong>
        ) : (
          <Guide
            ar={ar}
            step={step}
            round={page}
            alert={warning}
            release={gesture.units > 0 && Math.round(progress) >= total}
          />
        )}
      </div>
      <button
        type="button"
        className="mk-surface"
        ref={surface}
        data-working={gesture.units > 0}
        data-turn={motion?.kind}
        disabled={page.served || (step.kind !== "move" && step.kind !== "decorate")}
        aria-label={
          step.kind === "move"
            ? gestures[step.action][ar ? 1 : 0]
            : t("Decorate the dish", "زيّني الطبق")
        }
        {...gesture.events}
        onClick={(e) => {
          if (step.kind === "move") gesture.click(e);
          if (!selected) return;
          const theta = page.garnishes.length * Math.PI * 0.76;
          const at = e.detail
            ? localPoint({ x: e.clientX, y: e.clientY }, e.currentTarget)
            : { x: 50 + 18 * Math.sin(theta), y: 55 - 14 * Math.cos(theta) };
          choose(selected, at);
        }}
      >
        <span className="mk-counter">
          <WorkspaceFood
            dish={dish}
            round={page}
            ratio={progress / total}
            finishing={motion?.finishing}
          />
        </span>
        {page.served && (
          <span className="mk-confetti" aria-hidden>
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} style={{ rotate: i * 30 + "deg" }}>
                <Star fill="currentColor" />
              </i>
            ))}
          </span>
        )}
      </button>
      <div className="mk-dock" key={page.served ? "served" : page.stage}>
        {page.served ? (
          <div className="mk-finish">
            <button
              type="button"
              className="mk-secondary"
              data-action="restart"
              onClick={() => act({ type: "restart" })}
            >
              <RotateCcw aria-hidden />
              {t("Cook again", "أعيدي الوصفة")}
            </button>
            <button type="button" className="mk-primary" data-action="book" onClick={back}>
              <BookOpen aria-hidden />
              {t("More recipes", "وصفات أخرى")}
            </button>
          </div>
        ) : (
          <>
            {step.kind === "add" && (
              <Tray
                ar={ar}
                items={step.tray}
                used={step.items.slice(0, page.count)}
                hint={warning ? step.items[page.count] : undefined}
                surface={surface}
                choose={choose}
              />
            )}
            {step.kind === "move" && (
              <MotionMeter
                action={step.action}
                ar={ar}
                progress={progress}
                tap={() => act({ type: "move", units: 1 })}
              />
            )}
            {step.kind === "heat" && (
              <HeatControl
                ar={ar}
                action={step.action}
                retries={page.retries}
                check={(hit) => act({ type: "heat", hit })}
              />
            )}
            {step.kind === "decorate" && (
              <>
                <Tray
                  ar={ar}
                  items={step.toppings}
                  selected={selected}
                  surface={surface}
                  choose={choose}
                />
                <div className="mk-plate-controls">
                  <button
                    type="button"
                    className="mk-round"
                    data-action="undo"
                    aria-label={t("Undo topping", "تراجعي عن الزينة")}
                    disabled={!page.garnishes.length}
                    onClick={() => act({ type: "undo" })}
                  >
                    <Undo2 aria-hidden />
                  </button>
                  <button
                    type="button"
                    className="mk-primary"
                    data-action="serve"
                    onClick={() => act({ type: "serve" })}
                  >
                    {t("Serve", "قدّمي")} <ArrowRight aria-hidden />
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
