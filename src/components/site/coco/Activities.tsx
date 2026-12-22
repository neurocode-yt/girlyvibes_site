import { useEffect, useRef, useState } from "react";
import { Bomb, Check, Heart, Star, X } from "lucide-react";
import type { CocoGame } from "./useCoco";
import { BOUTIQUE_ITEMS } from "./boutique";
import { PookieCoin } from "../Pookies";

export type Panel = "shop" | "bag" | "feed" | "play";
type Props = {
  game: CocoGame;
  ar: boolean;
  panel: Panel;
  close: () => void;
  open: (p: Panel) => void;
};
const ids: string[] = BOUTIQUE_ITEMS.map((i) => i.id);
export function Sticker({ id }: { id: string }) {
  const i = ids.indexOf(id);
  return (
    <span
      aria-hidden="true"
      className={"cc-sticker cc-" + id}
      style={{ backgroundPosition: (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%" }}
    />
  );
}

export function Activities(props: Props) {
  const { ar, panel, game, close, open } = props;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const shop = panel === "shop";
  const [notice, setNotice] = useState("");
  const items = game.items.filter(
    (i) => shop || (game.inventory.includes(i.id) && (panel !== "feed" || i.type === "food")),
  );
  const titles = {
    shop: ar ? "متجر كوكو" : "Coco’s Boutique",
    bag: ar ? "حقيبتي" : "My bag",
    feed: ar ? "وقت الحلوى" : "Treat time",
    play: ar ? "فرقعي البالونات" : "Balloon Pop",
  };
  const alternate = () => {
    setNotice("");
    open(shop ? "bag" : "shop");
  };
  return (
    <dialog
      ref={dialog}
      className={"cc-panel cc-panel-" + panel}
      aria-label={titles[panel]}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="cc-inner">
        <header>
          <h3>{titles[panel]}</h3>
          {panel !== "play" && (
            <span className="cc-balance" title={ar ? "بوكيز" : "Pookies"}>
              <PookieCoin />
              {game.coins}
            </span>
          )}
          <button className="cc-round" aria-label={ar ? "إغلاق" : "Close"} onClick={close}>
            <X />
          </button>
        </header>
        {panel === "play" ? (
          <Arcade {...props} />
        ) : (
          <>
            <div className="cc-shelf">
              {items.map((item) => {
                const count = game.inventory.filter((id) => item.id === id).length;
                const worn = game.equipped.includes(item.id);
                const owned = count > 0 && item.type !== "food";
                const name = (ar ? item.nameAr : item.nameEn).split(" ").slice(0, -1).join(" ");
                const action = shop
                  ? owned
                    ? ar
                      ? "تم الشراء"
                      : "Owned"
                    : item.cost
                  : item.type === "food"
                    ? ar
                      ? "إطعام"
                      : "Feed"
                    : worn
                      ? ar
                        ? "إزالة"
                        : "Remove"
                      : item.type === "decor"
                        ? ar
                          ? "ضعيها"
                          : "Place"
                        : ar
                          ? "ارتداء"
                          : "Wear";
                return (
                  <button
                    key={item.id}
                    disabled={
                      shop
                        ? owned || game.coins < item.cost
                        : item.type === "food" && game.mood !== "idle"
                    }
                    onClick={async () => {
                      if (shop) {
                        if (await game.buy(item))
                          setNotice(name + (ar ? " · تمت الإضافة!" : " · Added!"));
                      } else {
                        game.useItem(item);
                        close();
                      }
                    }}
                  >
                    <Sticker id={item.id} />
                    <strong>
                      {name}
                      {!shop && item.type === "food" ? " ×" + count : ""}
                    </strong>
                    <span>
                      {shop && !owned ? (
                        <PookieCoin />
                      ) : (
                        (shop ? owned : worn) && <Check size={16} />
                      )}
                      {action}
                    </span>
                  </button>
                );
              })}
              {!items.length && (
                <p>
                  {ar ? "لنختر شيئاً من المتجر!" : "Pick a little something from the boutique!"}
                </p>
              )}
            </div>
            <footer>
              <span role="status">
                {notice ||
                  (game.mood === "sleeping"
                    ? ar
                      ? "أيقظي كوكو أولاً لإطعامها"
                      : "Wake Coco before feeding her."
                    : shop
                      ? ar
                        ? "العبي فرقعة البالونات لكسب البوكيز"
                        : "Play Balloon Pop to earn Pookies."
                      : ar
                        ? "اختاري غرضاً لاستخدامه"
                        : "Tap an item to use it.")}
              </span>
              <button className="cc-primary" onClick={alternate}>
                {titles[shop ? "bag" : "shop"]}
              </button>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}

type Target = { id: number; x: number; kind: "gold" | "bomb" | "normal" };
function Arcade({ game, ar, close }: Props) {
  const [round, setRound] = useState<"intro" | "live" | "done">("intro");
  const [left, setLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [targets, setTargets] = useState<Target[]>([]);
  const earned = Math.floor(score / 1.5) + 10;
  const paid = useRef(false);
  useEffect(() => {
    if (round !== "live") return;
    let id = 0;
    const spawn = () => {
      const chance = Math.random();
      const target: Target = {
        id: ++id,
        x: 8 + ((id * 37) % 84),
        kind: chance > 0.85 ? "gold" : chance > 0.65 ? "bomb" : "normal",
      };
      setTargets((old) => [...old.slice(-6), target]);
    };
    spawn();
    const tick = window.setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    const appear = window.setInterval(spawn, 760);
    return () => {
      window.clearInterval(tick);
      window.clearInterval(appear);
    };
  }, [round]);

  useEffect(() => {
    if (round === "live" && left === 0 && !paid.current) {
      paid.current = true;
      setRound("done");
      game.reward(earned);
    }
  }, [round, left, earned, game]);
  function start() {
    game.play("click");
    setTargets([]);
    paid.current = false;
    setScore(0);
    setLeft(30);
    setRound("live");
  }
  return round === "live" ? (
    <div className="cc-sky">
      <div className="cc-score">
        <span>⭐ {score}</span>
        <span>
          {left} {ar ? "ث" : "s"}
        </span>
      </div>
      {targets.map(({ id, x, kind }) => (
        <button
          key={id}
          aria-label={
            kind === "bomb"
              ? ar
                ? "قنبلة"
                : "Bomb"
              : kind === "gold"
                ? ar
                  ? "نجمة"
                  : "Star"
                : ar
                  ? "بالون"
                  : "Balloon"
          }
          className={"cc-target " + kind}
          style={
            {
              left: x + "%",
              "--column": ((id % 3) + 0.5) * (100 / 3) + "%",
              "--row": 20 + (Math.floor(id / 3) % 3) * 26 + "%",
            } as React.CSSProperties
          }
          onAnimationEnd={() => setTargets((all) => all.filter((b) => b.id !== id))}
          onClick={() => {
            setTargets((all) => all.filter((b) => b.id !== id));
            game.play(kind === "bomb" ? "fail" : kind === "gold" ? "star" : "pop");
            if (kind === "bomb") setLeft((n) => Math.max(0, n - 5));
            else setScore((n) => n + (kind === "gold" ? 40 : 15));
          }}
        >
          {kind === "gold" ? <Star /> : kind === "bomb" ? <Bomb /> : <Heart />}
        </button>
      ))}
    </div>
  ) : (
    <div className="cc-instructions">
      <span className="cc-art cc-art-3" aria-hidden="true" />
      {round === "intro" ? (
        <p>
          {ar
            ? "لديكِ ٣٠ ثانية! فرقعي البالونات (+١٥) والنجوم الذهبية (+٤٠). كل قنبلة تخصم ٥ ثوانٍ."
            : "You have 30 seconds! Pop balloons (+15) and gold stars (+40). Each bomb costs 5 seconds."}
        </p>
      ) : (
        <p>
          {ar ? "نقاطكِ" : "Your score"} <b>{score}</b>
          <br />
          <PookieCoin /> +{earned} {ar ? "بوكيز" : "Pookies"} · +30 XP
        </p>
      )}
      <button className="cc-primary" onClick={start}>
        {round === "intro"
          ? ar
            ? "ابدئي اللعب"
            : "Start game"
          : ar
            ? "العبي مجدداً"
            : "Play again"}
      </button>
      {round === "done" && (
        <button onClick={close}>{ar ? "العودة إلى كوكو" : "Back to Coco"}</button>
      )}
    </div>
  );
}
