import { useEffect, useState } from "react";
import { BOUTIQUE_ITEMS, type Item } from "./boutique";

export type Mood = "idle" | "sleeping" | "petting" | "giggling" | "tumbling" | "eating";
export type Sound = (
  cue: "click" | "pet" | "feed" | "pop" | "sleep" | "win" | "fail" | "buy",
) => void;
const reactionMs = { petting: 1800, giggling: 1650, tumbling: 2950, eating: 1800 };
type State = {
  inventory: string[];
  equipped: string[];
  level: number;
  xp: number;
  love: number;
  energy: number;
  muted: boolean;
};
const initial: State = {
  inventory: ["boba"],
  equipped: [],
  level: 1,
  xp: 20,
  love: 50,
  energy: 50,
  muted: false,
};
const keys: Record<keyof State, string> = {
  inventory: "gv-bunny-inventory",
  equipped: "gv-bunny-equipped",
  level: "gv-bunny-lvl",
  xp: "gv-bunny-xp",
  love: "gv-bunny-love",
  energy: "gv-bunny-energy",
  muted: "gv-bunny-muted",
};
function read<T extends keyof State>(key: T): State[T] {
  try {
    const value = JSON.parse(localStorage.getItem(keys[key]) ?? "null");
    if (Array.isArray(initial[key])) {
      if (Array.isArray(value) && value.every((v) => typeof v === "string"))
        return value as State[T];
    } else if (
      typeof value === typeof initial[key] &&
      (typeof value === "boolean" || Number.isFinite(value))
    )
      return value;
  } catch {
    /* Keep individual defaults if a save is unreadable. */
  }
  return initial[key];
}

export function useCoco(coins: number, saveCoins: (n: number) => void, sound: Sound) {
  const [state, setState] = useState(initial);
  const [ready, setReady] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const [treat, setTreat] = useState<string>();
  useEffect(() => {
    setState({
      inventory: read("inventory"),
      equipped: read("equipped"),
      level: read("level"),
      xp: read("xp"),
      energy: read("energy"),
      love: read("love"),
      muted: read("muted"),
    });
    setReady(true);
  }, []);
  useEffect(() => {
    if (mood === "idle" || mood === "sleeping") return;
    const reset = window.setTimeout(() => setMood("idle"), reactionMs[mood]);
    return () => window.clearTimeout(reset);
  }, [mood]);

  function update(changes: Partial<State>, xp = 0) {
    if (xp) {
      const total = state.xp + xp;
      const level = Math.min(5, state.level + Math.floor(total / 100));
      changes.xp = level === 5 ? Math.min(100, total - (level - state.level) * 100) : total % 100;
      changes.level = level;
      if (level > state.level) play("win");
    }
    setState({ ...state, ...changes });
    for (const key of Object.keys(changes) as (keyof State)[]) {
      try {
        localStorage.setItem(keys[key], JSON.stringify(changes[key]));
      } catch {
        /* The in-memory state still works. */
      }
    }
  }
  function play(cue: Parameters<Sound>[0]) {
    if (!state.muted) sound(cue);
  }
  // Only the first tap in a chain awards XP and spends energy.
  function pet() {
    if (mood === "petting" || mood === "giggling") {
      setMood(mood === "petting" ? "giggling" : "tumbling");
      play("pet");
      return;
    }
    if (mood !== "idle") return;
    play("pet");
    setMood("petting");
    update({ love: Math.min(100, state.love + 15), energy: Math.max(0, state.energy - 5) }, 12);
  }
  function sleep() {
    if (mood === "tumbling") return;
    if (mood === "sleeping") {
      setMood("idle");
      play("click");
    } else {
      play("sleep");
      setMood("sleeping");
      update({ energy: Math.min(100, state.energy + 35), love: Math.min(100, state.love + 10) });
    }
  }
  function useItem(item: Item) {
    const index = state.inventory.indexOf(item.id);
    if (index < 0) return;
    if (item.type === "food") {
      if (mood !== "idle") return;
      play("feed");
      setMood("eating");
      setTreat(item.id);
      update(
        {
          inventory: state.inventory.filter((_, i) => i !== index),
          energy: Math.min(100, state.energy + item.value),
          love: Math.min(100, state.love + 8),
        },
        20,
      );
    } else {
      play("click");
      update({
        equipped: state.equipped.includes(item.id)
          ? state.equipped.filter((id) => id !== item.id)
          : [...state.equipped, item.id],
      });
    }
  }
  function buy(item: Item) {
    if (coins < item.cost || (item.type !== "food" && state.inventory.includes(item.id))) return;
    play("buy");
    saveCoins(coins - item.cost);
    update({
      inventory: [...state.inventory, item.id],
      ...(item.type !== "food" ? { equipped: [...state.equipped, item.id] } : {}),
    });
  }
  function reward(earned: number) {
    saveCoins(coins + earned);
    update({}, 30);
    play("win");
  }
  return {
    ...state,
    ready,
    coins,
    mood,
    treat,
    play,
    pet,
    sleep,
    useItem,
    buy,
    reward,
    toggleSound: () => update({ muted: !state.muted }),
    items: BOUTIQUE_ITEMS,
  };
}
export type CocoGame = ReturnType<typeof useCoco>;
