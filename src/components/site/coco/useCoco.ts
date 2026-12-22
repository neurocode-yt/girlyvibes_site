import { useRoomAudio } from "./audio";
import { useEffect, useState } from "react";
import { BOUTIQUE_ITEMS, type Item } from "./boutique";
import { earnPookies, updateWallet, usePookies } from "@/lib/pookies";

export type Mood = "idle" | "sleeping" | "petting" | "giggling" | "tumbling" | "eating";
const reactionMs = { petting: 1800, giggling: 1650, tumbling: 2950, eating: 1800 };
type State = {
  level: number;
  xp: number;
  love: number;
  energy: number;
  muted: boolean;
};
const initial: State = {
  level: 1,
  xp: 20,
  love: 50,
  energy: 50,
  muted: false,
};
const keys: Record<keyof State, string> = {
  level: "gv-bunny-lvl",
  xp: "gv-bunny-xp",
  love: "gv-bunny-love",
  energy: "gv-bunny-energy",
  muted: "gv-bunny-muted",
};
function read<T extends keyof State>(key: T): State[T] {
  try {
    const value = JSON.parse(localStorage.getItem(keys[key]) ?? "null");
    if (
      typeof value === typeof initial[key] &&
      (typeof value === "boolean" || Number.isFinite(value))
    )
      return value;
  } catch {
    /* Keep individual defaults if a save is unreadable. */
  }
  return initial[key];
}

export function useCoco(active: boolean, ar: boolean) {
  const { balance, inventory, equipped } = usePookies();
  const [state, setState] = useState(initial);
  const [ready, setReady] = useState(false);
  const play = useRoomAudio(active && ready && !state.muted, ar);
  const [mood, setMood] = useState<Mood>("idle");
  const [treat, setTreat] = useState<string>();
  useEffect(() => {
    setState({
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
      if (level > state.level) play("level");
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
  // Only the first tap in a chain awards XP and spends energy.
  function pet() {
    if (mood === "petting" || mood === "giggling") {
      setMood(mood === "petting" ? "giggling" : "tumbling");
      play(mood === "petting" ? "tickle" : "roll");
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
      play("wake");
    } else {
      play("sleep");
      setMood("sleeping");
      update({ energy: Math.min(100, state.energy + 35), love: Math.min(100, state.love + 10) });
    }
  }
  async function useItem(item: Item) {
    if (item.type === "food") {
      if (mood !== "idle") return;
      const consumed = await updateWallet((wallet) => {
        const index = wallet.inventory.indexOf(item.id);
        if (index < 0) return wallet;
        return { ...wallet, inventory: wallet.inventory.filter((_, i) => i !== index) };
      });
      if (!consumed) return;
      play("feed");
      setMood("eating");
      setTreat(item.id);
      update(
        {
          energy: Math.min(100, state.energy + item.value),
          love: Math.min(100, state.love + 8),
        },
        20,
      );
    } else {
      const changed = await updateWallet((wallet) => {
        if (!wallet.inventory.includes(item.id)) return wallet;
        return {
          ...wallet,
          equipped: wallet.equipped.includes(item.id)
            ? wallet.equipped.filter((id) => id !== item.id)
            : [...wallet.equipped, item.id],
        };
      });
      if (changed) play("click");
    }
  }
  async function buy(item: Item) {
    const purchased = await updateWallet((wallet) => {
      const food = item.type === "food";
      if (wallet.balance < item.cost || (!food && wallet.inventory.includes(item.id)))
        return wallet;
      return {
        ...wallet,
        balance: wallet.balance - item.cost,
        inventory: [...wallet.inventory, item.id],
        equipped: food ? wallet.equipped : [...wallet.equipped, item.id],
      };
    });
    if (purchased) play("buy");
    return purchased;
  }
  function reward(earned: number) {
    void earnPookies(earned);
    update({}, 30);
    play("win");
  }
  return {
    ...state,
    ready,
    inventory,
    equipped,
    coins: balance,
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
