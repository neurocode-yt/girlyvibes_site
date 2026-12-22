import { useState, useRef, useEffect, type PointerEvent, type ReactNode } from "react";
import {
  BookOpen,
  Check,
  ChevronRight,
  CupSoda,
  Heart,
  IceCreamBowl,
  Maximize,
  Minimize,
  RotateCcw,
  Store,
  Volume2,
  VolumeX,
  X,
  Play,
  Sparkles,
  Leaf,
  ReceiptText,
} from "lucide-react";
import { Drink, Guest, Icon, RibbonBow } from "./CounterArt";
import { PookieCoin } from "../Pookies";
import { updateWallet, usePookies } from "@/lib/pookies";
import {
  flavors,
  menu,
  guests,
  orderIndex,
  shops,
  shiftSize,
  ingredients,
  progress,
  loadCafe,
  wages,
  reactions,
  type Change,
} from "./menu";
import { useSounds } from "./sounds";

type Panel = "book" | "shop" | "receipt" | "bonus" | "finish";
type Stage = "fruit" | "base" | "ice" | "shake" | "top" | "serve";
const stages: Record<Stage, [string, string]> = {
  fruit: ["Pick a flavor", "اختاري النكهة"],
  base: ["Pour the base", "أضيفي المشروب"],
  ice: ["Add ice", "أضيفي الثلج"],
  shake: ["Shake the cup", "رُجّي الكوب"],
  top: ["Add a topping", "أضيفي الزينة"],
  serve: ["Serve the drink", "قدّمي المشروب"],
};
const tray = [0, 1, 2, 3, 4, 5, 6, 7];
function Modal({
  title,
  close,
  children,
  ar,
}: {
  title: string;
  close?: () => void;
  children: ReactNode;
  ar: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="pb-modal"
      ref={dialog}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close?.();
      }}
    >
      <div className="pb-inside">
        <header>
          <h3>{title}</h3>
          {close && (
            <button aria-label={ar ? "إغلاق" : "Close"} className="pb-circle" onClick={close}>
              <X />
            </button>
          )}
        </header>
        {children}
      </div>
    </dialog>
  );
}

function Simulation({ done, cancel, ar }: { done: () => void; cancel: () => void; ar: boolean }) {
  const [left, setLeft] = useState(5);
  const scene = Math.min(2, Math.floor((5 - left) / 2));
  const shop = shops[scene];
  useEffect(() => {
    if (left === 0) return;
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return (
    <div className="pb-receipt">
      <figure
        className="pb-tour"
        style={{ backgroundImage: "url(/games/boba/" + shop.id + ".webp)" }}
      >
        <figcaption>{shop.name[ar ? 1 : 0]}</figcaption>
        <Drink
          key={shop.id}
          mix={
            [
              [0, 8, -1, 12, 0],
              [3, 8, 11, 14, 2],
              [2, 9, 11, 13, 1],
            ][scene]
          }
          seal
        />
      </figure>
      <p>
        {ar
          ? "عرض تجريبي محلي فقط. لا توجد إعلانات حقيقية."
          : "Offline demo only. No real ad is playing."}
      </p>
      <progress aria-label={ar ? "تقدّم العرض" : "Preview progress"} max="5" value={5 - left} />
      <button className="pb-main" disabled={left > 0} onClick={done}>
        {left > 0
          ? (ar ? "عرض تجريبي · " : "Demo · ") + left
          : ar
            ? "استلمي المكافأة"
            : "Collect bonus"}
      </button>
      <button className="pb-light" onClick={cancel}>
        {ar ? "إلغاء والعودة" : "Cancel and return"}
      </button>
    </div>
  );
}

export function Cafe({ ar }: { ar: boolean }) {
  const lang = ar ? 1 : 0;
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  const wallet = usePookies();
  const data = loadCafe(wallet.cafe, wallet.balance);
  const [relax, setRelax] = useState(false);
  const [panel, setPanel] = useState<Panel>();
  const [mix, setMix] = useState<number[]>([]);
  const [mistake, setMistake] = useState(false);
  const [warning, setWarning] = useState(false);
  const [shaken, setShaken] = useState(false);
  const [motion, setMotion] = useState<"pour" | "drop" | "shake" | "handoff">();
  const [expanded, setExpanded] = useState(false);
  const [demo, setDemo] = useState(false);
  const [guide, setGuide] = useState<number>();
  const game = useRef<HTMLElement>(null);
  const glass = useRef<HTMLButtonElement>(null);
  const pointer = useRef<{ x: number; y: number; id: number } | null>(null);
  const [drag, setDrag] = useState<{ x: number; y: number; id: number }>();
  const locked = useRef(false);
  const { sound, voice, stopVoice } = useSounds(ar, data.muted);
  const handing = motion === "handoff";
  const served = Math.max(0, Math.min(shiftSize - 1, data.served - Number(handing)));
  const index = guide ?? orderIndex(data.shift, served);
  const guest = ((data.shift - 1) * shiftSize + served) % guests.length;
  const order = menu[index];
  const reaction = reactions[guest % reactions.length];
  const free = relax && guide === undefined;
  const needsIce = free || order.recipe.length === 4;
  const stage: Stage = !mix.length
    ? "fruit"
    : mix.length === 1
      ? "base"
      : mix.length === 2 && needsIce
        ? "ice"
        : !shaken
          ? "shake"
          : mix.length < 4
            ? "top"
            : "serve";
  const expected =
    stage === "fruit"
      ? order.recipe[0]
      : stage === "base"
        ? order.recipe[1]
        : stage === "ice"
          ? 11
          : order.recipe[order.recipe.length - 1];
  const opts =
    stage === "fruit"
      ? free
        ? tray
        : tray.filter((i) => [0, 2, 5, 7].some((n) => (expected + n) % 8 === i))
      : stage === "base"
        ? [8, 9, 10]
        : stage === "ice"
          ? free
            ? [11, -1]
            : [11]
          : stage === "top"
            ? [12, 13, 14, 15]
            : [];
  const activeShop = shops[data.shop];
  const hint = warning
    ? t("Try", "جرّبي") + " " + ingredients[expected][lang]
    : stages[stage][lang];
  const finished = data.served === shiftSize;
  const remaining = shiftSize - data.served;
  const modal = panel ?? (finished && !handing ? "receipt" : undefined);
  useEffect(() => {
    setDemo(["localhost", "127.0.0.1", "[::1]"].includes(location.hostname));
    const onResize = () => setExpanded(document.fullscreenElement === game.current);
    document.addEventListener("fullscreenchange", onResize);
    return () => document.removeEventListener("fullscreenchange", onResize);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !modal && !document.fullscreenElement) setExpanded(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", escape);
    };
  }, [expanded, modal]);
  function change(action: Change) {
    return updateWallet((current) => {
      const latest = loadCafe(current.cafe, current.balance);
      if (
        (action.type === "serve" || action.type === "collect") &&
        (data.shift !== latest.shift || data.served !== latest.served)
      )
        return current;
      const next = progress(latest, action);
      if (next === latest) return current;
      const { coins, ...cafe } = next;
      return { ...current, balance: coins, cafe };
    });
  }
  function reset() {
    setMix([]);
    setShaken(false);
    setWarning(false);
    setMistake(false);
  }
  // Another tab can finish this order or collect its receipt while we play.
  useEffect(() => {
    if (!locked.current && !relax) reset();
    if (!finished) setPanel((current) => (current === "bonus" ? undefined : current));
  }, [data.shift, data.served, finished, relax]);
  useEffect(() => {
    if (!motion) return;
    const id = setTimeout(
      () => {
        locked.current = false;
        setMotion(undefined);
        if (motion === "handoff") {
          reset();
          if (nextGuest.current) latestVoice.current(nextGuest.current);
          nextGuest.current = null;
        }
      },
      motion === "handoff" ? 1700 : motion === "shake" ? 740 : 550,
    );
    return () => clearTimeout(id);
  }, [motion]);
  const latestVoice = useRef(voice);
  useEffect(() => {
    latestVoice.current = voice;
  });
  const nextGuest = useRef<string | null>(null);
  function animate(which: NonNullable<typeof motion>) {
    locked.current = true;
    setMotion(which);
  }
  function choose(item: number) {
    if (locked.current || modal) return;
    if (!free && item !== expected) {
      setWarning(true);
      setMistake(true);
      sound("oops");
      return;
    }
    setWarning(false);
    if (stage === "fruit" || stage === "base") {
      sound("pour");
      animate("pour");
    } else {
      sound(item === 11 ? "ice" : item === -1 ? "tap" : "pearls");
      animate("drop");
    }
    setMix([...mix, item]);
  }
  function act() {
    if (locked.current || modal) return;
    if (stage === "shake") {
      if (mix.length === 2) setMix([...mix, -1]);
      setShaken(true);
      animate("shake");
      sound("shake");
    } else if (stage === "serve") {
      if (relax) {
        setPanel("finish");
        sound("cash");
        return;
      }
      nextGuest.current =
        data.served + 1 < shiftSize ? menu[orderIndex(data.shift, data.served + 1)].id : null;
      animate("handoff");
      change({ type: "serve", perfect: !mistake });
      sound("serve");
      voice(reaction[0]);
    }
  }
  function undo() {
    setWarning(false);
    sound("tap");
    if (shaken && mix.length === 3) {
      setShaken(false);
      if (!needsIce) setMix(mix.slice(0, 2));
    } else setMix(mix.slice(0, Math.min(3, mix.length - 1)));
  }
  function switchMode(next: boolean, recipe?: number) {
    if (locked.current || finished) return;
    stopVoice();
    setRelax(next);
    setGuide(recipe);
    reset();
    setPanel(undefined);
    sound("tap");
  }
  function collect(bonus: boolean) {
    if (!finished || (bonus && (!demo || modal !== "bonus"))) return;
    change({ type: "collect", bonus });
    setPanel(undefined);
    reset();
    sound("cash");
    voice("shift");
  }
  async function fullscreen() {
    if (expanded) {
      if (document.fullscreenElement) await document.exitFullscreen();
      setExpanded(false);
    } else {
      try {
        await game.current!.requestFullscreen();
      } catch {
        setExpanded(true);
      }
    }
  }
  const hold = useRef<number | undefined>(undefined);
  function cancelPointer() {
    window.clearTimeout(hold.current);
    pointer.current = null;
    setDrag(undefined);
  }
  useEffect(() => {
    cancelPointer();
    window.addEventListener("blur", cancelPointer);
    return () => {
      window.clearTimeout(hold.current);
      window.removeEventListener("blur", cancelPointer);
    };
  }, [modal, relax, guide, stage]);
  function point(e: PointerEvent<HTMLButtonElement>, id: number) {
    if (locked.current || !e.isPrimary || e.button !== 0 || pointer.current) return;
    const start = { x: e.clientX, y: e.clientY, id };
    pointer.current = start;
    dragged.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (id >= 0 && id <= 10) {
      hold.current = window.setTimeout(() => {
        if (pointer.current !== start) return;
        pointer.current = null;
        dragged.current = true;
        choose(id);
      }, 350);
    }
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    const start = pointer.current;
    if (!start || !e.isPrimary) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 9) {
      window.clearTimeout(hold.current);
      dragged.current = true;
      if (start.id === -2) {
        pointer.current = null;
        if (stage === "shake") act();
      } else setDrag({ x: e.clientX, y: e.clientY, id: start.id });
    }
  }
  const dragged = useRef(false);
  function release(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary) return;
    const start = pointer.current;
    cancelPointer();
    if (start && start.id !== -2 && dragged.current && glass.current) {
      const { left, right, top, bottom } = glass.current.getBoundingClientRect();
      if (
        e.clientX >= left - 16 &&
        e.clientX <= right + 16 &&
        e.clientY >= top - 12 &&
        e.clientY <= bottom + 12
      )
        choose(start.id);
    }
  }
  const close = () => setPanel(undefined);
  const replay = () => {
    if (!free && !handing && !data.muted) voice(order.id);
  };
  const receipt = wages(data);
  const title =
    modal === "shop"
      ? t("My cafés", "مقاهيّ")
      : modal === "book"
        ? t("Recipe book", "كتاب الوصفات")
        : modal === "finish"
          ? t("Your creation", "ابتكاركِ")
          : modal === "bonus"
            ? t("Bonus preview", "تجربة المكافأة")
            : t("Shift complete!", "انتهت الوردية!");
  return (
    <section
      className={"pb-game" + (expanded ? " pb-full" : "")}
      ref={game}
      aria-label={t("Pookie Boba Café", "مقهى بوكي بوبا")}
      dir={ar ? "rtl" : "ltr"}
    >
      <div className="pb-frame" data-stage={stage} data-effect={motion} data-shop={activeShop.id}>
        {!relax && (
          <div className="pb-shift" role="status" aria-atomic="true">
            <span>
              <bdi dir="ltr">
                {data.served}/{shiftSize}
              </bdi>{" "}
              {t("served", "تم تقديمها")}
            </span>
            <span className="pb-hearts" aria-hidden="true">
              {Array.from({ length: shiftSize }, (_, i) => (
                <Heart key={i} data-filled={i < data.served} />
              ))}
            </span>
            <span>
              {finished
                ? t("Shift complete!", "انتهت الوردية!")
                : t(`${remaining} left`, `المتبقي ${remaining}`)}
            </span>
          </div>
        )}
        <div
          className="pb-scene"
          style={{ backgroundImage: "url(/games/boba/" + activeShop.id + ".webp)" }}
        >
          <div className="pb-tools">
            <div className="pb-modes">
              {[false, true].map((next) => (
                <button
                  key={String(next)}
                  disabled={!!motion}
                  aria-pressed={next === relax}
                  onClick={() => {
                    if (next !== relax || guide !== undefined) switchMode(next);
                  }}
                >
                  {next ? <Leaf /> : <ReceiptText />}
                  {next ? t("Relax", "استرخاء") : t("Shift ", "وردية ") + data.shift}
                </button>
              ))}
            </div>
            <div className="pb-actions">
              <button
                className="pb-bank"
                aria-label={t("My cafés", "مقاهيّ") + " · " + data.coins + t(" Pookies", " بوكيز")}
                onClick={() => setPanel("shop")}
                disabled={!!motion}
              >
                <PookieCoin />
                {data.coins}
                <Store />
              </button>
              {[
                {
                  label: t("Recipe book", "كتاب الوصفات"),
                  icon: <BookOpen />,
                  click: () => setPanel("book"),
                },
                {
                  label: data.muted ? t("Sound on", "تشغيل الصوت") : t("Mute", "كتم الصوت"),
                  icon: data.muted ? <VolumeX /> : <Volume2 />,
                  click: () => change({ type: "mute" }),
                },
                {
                  label: expanded ? t("Exit full screen", "تصغير") : t("Full screen", "ملء الشاشة"),
                  icon: expanded ? <Minimize /> : <Maximize />,
                  click: fullscreen,
                },
              ].map((item, i) => (
                <button
                  key={i}
                  disabled={i === 0 && !!motion}
                  className="pb-circle"
                  title={item.label}
                  aria-label={item.label}
                  onClick={item.click}
                >
                  {item.icon}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            key={guest}
            className="pb-customer"
            disabled={data.muted || free || handing}
            onClick={replay}
            aria-label={t("Hear the order", "اسمعي الطلب")}
          >
            <Guest index={guest} happy={handing || modal === "finish"} />
            <span className="pb-call">
              {handing ? (
                reaction[lang + 1]
              ) : free ? (
                t("Surprise me!", "فاجئيني!")
              ) : (
                <>
                  {" "}
                  {!data.muted && <Volume2 />}
                  {guests[guest][lang]}
                </>
              )}
            </span>
          </button>
          <div className="pb-ticket">
            <div className="pb-pin" />
            <div className="pb-count">
              {relax ? (
                t("Relax mode", "وضع الاسترخاء")
              ) : (
                <>
                  {served + 1 === shiftSize ? t("Final order", "آخر طلب") : t("Order", "طلب")}{" "}
                  <bdi dir="ltr">
                    {served + 1} / {shiftSize}
                  </bdi>
                </>
              )}
            </div>
            <h3>{free ? t("Your own mix", "خلطتكِ الخاصة") : order.name[lang]}</h3>
            <div className="pb-list">
              {(free ? mix.slice(0, 4).filter((n) => n >= 0) : order.recipe).map((id) => (
                <div key={id} data-ticked={mix.includes(id)}>
                  <Icon item={id} />
                  <span>{ingredients[id][lang]}</span>
                  <i>{mix.includes(id) && <Check />}</i>
                </div>
              ))}
              {free && !mix.length && (
                <p>{t("Choose any flavor, base and topping.", "اختاري أي نكهة ومشروب وزينة.")}</p>
              )}
            </div>
            {!free && !data.muted && (
              <button className="pb-listen" onClick={replay}>
                <Volume2 />
                {t("Hear order", "اسمعي الطلب")}
              </button>
            )}
          </div>
          <button
            className="pb-glass"
            ref={glass}
            onClick={(e) => {
              if (!dragged.current || e.detail === 0) act();
            }}
            aria-label={stage === "shake" || stage === "serve" ? hint : t("Drink", "الكوب")}
            disabled={!!motion || !(stage === "shake" || stage === "serve")}
            onPointerDown={(e) => point(e, -2)}
            onPointerMove={move}
            onPointerUp={release}
            onPointerCancel={cancelPointer}
            onLostPointerCapture={cancelPointer}
          >
            <Drink mix={mix} shake={motion === "shake"} seal={stage === "serve" || handing} />
            {motion === "pour" && (
              <span
                className="pb-stream"
                style={{
                  background:
                    mix.length === 1 ? flavors[mix[0]] : mix[1] === 10 ? "#c5f5ff" : "#fff9e6",
                }}
              />
            )}
            {motion === "pour" && (
              <span className="pb-pour-icon">
                <Icon item={mix[mix.length - 1]} />
              </span>
            )}
          </button>
          {handing && (
            <div className="pb-pay">
              <PookieCoin />+{mistake ? 20 : 30}
            </div>
          )}
          <div className="pb-prompt" role="status" data-warn={warning}>
            {handing ? (
              <>
                <Heart fill="currentColor" />
                {reaction[lang + 1]}
              </>
            ) : (
              <>
                <Sparkles />
                {hint}
              </>
            )}
          </div>
          <button
            className="pb-circle pb-back"
            aria-label={t("Undo", "تراجع")}
            disabled={!!motion || !mix.length}
            onClick={undo}
          >
            <RotateCcw />
          </button>
        </div>
        <div className="pb-tray" data-total={opts.length}>
          {opts.map((id) => (
            <button
              key={id}
              className="pb-choice"
              data-id={id}
              data-hint={
                (warning || (!relax && data.shift === 1 && served === 0)) && id === expected
              }
              disabled={!!motion}
              onPointerDown={(e) => point(e, id)}
              onPointerMove={move}
              onPointerUp={release}
              onPointerCancel={cancelPointer}
              onLostPointerCapture={cancelPointer}
              onClick={(e) => {
                if (!dragged.current || e.detail === 0) choose(id);
                dragged.current = false;
              }}
            >
              {id < 0 ? <X /> : <Icon item={id} />}
              <span>{id < 0 ? t("No ice", "بلا ثلج") : ingredients[id][lang]}</span>
            </button>
          ))}
          {stage === "serve" && (
            <div className="pb-bows">
              {[
                t("Rose bow", "فيونكة وردية"),
                t("Lilac bow", "فيونكة بنفسجية"),
                t("Mint bow", "فيونكة بالنعناع"),
              ].map((label, i) => (
                <button
                  key={label}
                  title={label}
                  aria-label={label}
                  aria-pressed={mix[4] === i}
                  disabled={!!motion}
                  onClick={() => {
                    sound("tap");
                    setMix(mix[4] === i ? mix.slice(0, 4) : [...mix.slice(0, 4), i]);
                  }}
                >
                  <RibbonBow color={i} />
                </button>
              ))}
            </div>
          )}
          {!opts.length && (
            <button className="pb-main pb-act" disabled={!!motion} onClick={act}>
              <CupSoda />
              {handing
                ? t("Served!", "تم التقديم!")
                : stage === "shake"
                  ? t("Shake it!", "رُجّي الكوب!")
                  : relax
                    ? t("Finish drink", "إنهاء المشروب")
                    : t("Serve", "تقديم")}
              <ChevronRight />
            </button>
          )}
        </div>
      </div>
      {!expanded && (
        <p className="pb-tip">
          {t(
            "Tap or drag ingredients into the cup. Hold to pour, then swipe the cup to shake.",
            "اضغطي على المكونات أو اسحبيها إلى الكوب. اضغطي مطوّلًا للصبّ وحرّكي الكوب لرجّه.",
          )}
        </p>
      )}
      {drag && (
        <div className="pb-drag" style={{ left: drag.x, top: drag.y }}>
          {drag.id >= 0 ? <Icon item={drag.id} /> : <X />}
        </div>
      )}
      {wallet.temporary && (
        <p role="status">
          {t("Progress is available for this visit only.", "التقدم محفوظ لهذه الزيارة فقط.")}
        </p>
      )}
      {modal && (
        <Modal key={modal} title={title} ar={ar} close={modal === "receipt" ? undefined : close}>
          {modal === "receipt" && (
            <div className="pb-receipt">
              <div className="pb-medal">
                <CupSoda />
              </div>
              <strong>
                {t(`${data.served} drinks served`, `${data.served} مشروبات`)} · {data.perfect}{" "}
                {t("perfect", "مثالية")}
              </strong>
              <p>
                {t(
                  "20 Pookies per drink + 10 for each perfect order",
                  "٢٠ بوكيز لكل مشروب و١٠ إضافية لكل طلب مثالي",
                )}
              </p>
              <button className="pb-main" onClick={() => collect(false)}>
                <PookieCoin />
                {t("Collect ", "استلمي ")}
                {receipt}
              </button>
              {demo && (
                <button className="pb-light" onClick={() => setPanel("bonus")}>
                  <Play />
                  {t("Watch a demo for +", "شاهدي عرضاً تجريبياً لمكافأة +")}
                  {receipt}
                </button>
              )}
              {demo && (
                <small>
                  {t(
                    "Optional 5-second simulation · No real ads",
                    "محاكاة اختيارية لخمس ثوانٍ · بلا إعلانات حقيقية",
                  )}
                </small>
              )}
            </div>
          )}
          {modal === "bonus" && <Simulation ar={ar} cancel={close} done={() => collect(true)} />}
          {modal === "shop" && (
            <>
              <div className="pb-wallet">
                <PookieCoin />
                {data.coins} {t("Pookies", "بوكيز")}
              </div>
              <div className="pb-shops">
                {shops.map((shop, i) => (
                  <button
                    key={shop.id}
                    disabled={!data.owned.includes(i) && data.coins < shop.price}
                    onClick={() => {
                      change({ type: "shop", index: i });
                      sound(data.owned.includes(i) ? "tap" : "cash");
                      close();
                    }}
                  >
                    <img src={"/games/boba/" + shop.id + ".webp"} alt="" />
                    <strong>{shop.name[lang]}</strong>
                    <span>
                      {data.shop === i ? (
                        <Check />
                      ) : data.owned.includes(i) ? (
                        t("Open", "فتح")
                      ) : (
                        <>
                          <PookieCoin />
                          {shop.price}
                        </>
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <p>{t("Collect Pookies after five orders.", "اجمعي البوكيز بعد خمسة طلبات.")}</p>
            </>
          )}
          {modal === "book" && (
            <>
              <p>
                {t("Served", "قدّمتِ")} {data.stamps.length}/10 ·{" "}
                {t(
                  "Pick a recipe to practice in Relax mode.",
                  "اختاري وصفة للتدرب في وضع الاسترخاء.",
                )}
              </p>
              {data.favorites.length > 0 && (
                <div className="pb-faves">
                  {data.favorites.map((m) => (
                    <button
                      key={m.join()}
                      aria-label={m
                        .slice(0, 4)
                        .filter((n) => n >= 0)
                        .map((n) => ingredients[n][lang])
                        .join(" + ")}
                      onClick={() => {
                        switchMode(true);
                        setMix(m);
                        setShaken(true);
                      }}
                    >
                      <Drink mix={m} seal />
                    </button>
                  ))}
                </div>
              )}
              <div className="pb-menu">
                {menu.map((m, i) => (
                  <button key={m.id} onClick={() => switchMode(true, i)}>
                    <Drink
                      mix={
                        m.recipe.length === 3
                          ? [m.recipe[0], m.recipe[1], -1, m.recipe[2]]
                          : m.recipe
                      }
                      seal
                    />
                    <strong>{m.name[lang]}</strong>
                    {data.stamps.includes(i) && <Check />}
                  </button>
                ))}
              </div>
            </>
          )}
          {modal === "finish" && (
            <div className="pb-receipt">
              <div className="pb-showcase">
                <Drink mix={mix} seal />
              </div>
              <p>
                {mix
                  .slice(0, 4)
                  .filter((n) => n >= 0)
                  .map((n) => ingredients[n][lang])
                  .join(" + ")}
              </p>
              <button
                className="pb-main"
                onClick={() => {
                  change({ type: "save", mix });
                  switchMode(true);
                }}
              >
                <Heart />
                {t("Save to recipe book", "حفظ في كتاب الوصفات")}
              </button>
              <button className="pb-light" onClick={() => switchMode(true)}>
                <IceCreamBowl />
                {t("Make another", "مشروب آخر")}
              </button>
            </div>
          )}
        </Modal>
      )}
    </section>
  );
}
