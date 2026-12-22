import { updateWallet } from "@/lib/pookies";
import { recipes, sheets, targetCount, type Dish, type Ingredient } from "./recipes";

export type Garnish = { item: Ingredient; x: number; y: number };
export const maxGarnishes = 12;
export type Round = {
  revision: number;
  stage: number;
  count: number;
  wrong: boolean;
  retries: number;
  garnishes: Garnish[];
  served: boolean;
  best: number;
};
export type Cookbook = { muted: boolean; pages: Partial<Record<Dish, Round>> };
export const fresh: Round = {
  revision: 0,
  stage: 0,
  count: 0,
  wrong: false,
  retries: 0,
  garnishes: [],
  served: false,
  best: 0,
};

export function stars(round: Round) {
  return 1 + Number(!round.wrong) + Number(!round.retries);
}
export function reward(round: Round) {
  return 15 + stars(round) * 5;
}

function validCount(value: number) {
  return Number.isSafeInteger(value) && value >= 0;
}
function validPosition(value: number) {
  return Number.isFinite(value) && value >= 0 && value <= 100;
}

function validRound(dish: Dish, round: Round) {
  const step = recipes[dish][round.stage];
  if (
    !step ||
    !validCount(round.stage) ||
    !validCount(round.count) ||
    round.count >= targetCount(step) ||
    !validCount(round.best) ||
    round.best > 3 ||
    !validCount(round.retries) ||
    !validCount(round.revision) ||
    typeof round.wrong !== "boolean" ||
    typeof round.served !== "boolean" ||
    !Array.isArray(round.garnishes) ||
    round.garnishes.length > maxGarnishes
  )
    return false;
  if (step.kind !== "decorate") return !round.served && round.garnishes.length === 0;
  return round.garnishes.every(
    (mark) =>
      mark && step.toppings.includes(mark.item) && validPosition(mark.x) && validPosition(mark.y),
  );
}

// A changed recipe or a damaged page must not reset other dishes or the shared balance.
export function readBook(value: unknown): Cookbook {
  const book = value as Cookbook | null;
  const pages: Cookbook["pages"] = {};
  for (const dish of sheets.treats) {
    const page = book?.pages?.[dish];
    if (page && validRound(dish, page)) pages[dish] = page;
  }
  return { muted: book?.muted === true, pages };
}

export type Play =
  | { type: "add"; item: Ingredient }
  | { type: "move"; units: number }
  | { type: "heat"; hit: boolean }
  | { type: "place"; mark: Garnish }
  | { type: "undo" }
  | { type: "serve" }
  | { type: "restart" };

function play(dish: Dish, round: Round, event: Play): Round {
  if (event.type === "restart") return { ...fresh, best: round.best };
  if (round.served) return round;
  const step = recipes[dish][round.stage];
  if (event.type === "add" && step.kind === "add") {
    if (event.item !== step.items[round.count]) return { ...round, wrong: true };
  } else if (event.type === "move" && step.kind === "move") {
    if (!validCount(event.units) || !event.units) return round;
  } else if (event.type === "heat" && step.kind === "heat") {
    if (!event.hit) return { ...round, retries: round.retries + 1 };
  } else if (step.kind === "decorate") {
    if (
      event.type === "place" &&
      round.garnishes.length < maxGarnishes &&
      step.toppings.includes(event.mark.item) &&
      validPosition(event.mark.x) &&
      validPosition(event.mark.y)
    ) {
      return { ...round, garnishes: [...round.garnishes, event.mark] };
    }
    if (event.type === "undo" && round.garnishes.length)
      return { ...round, garnishes: round.garnishes.slice(0, -1) };
    if (event.type === "serve")
      return { ...round, best: Math.max(stars(round), round.best), served: true };
    return round;
  } else return round;

  const count = round.count + (event.type === "move" ? event.units : 1);
  if (count < targetCount(step)) return { ...round, count };
  return { ...round, stage: round.stage + 1, count: 0 };
}

// Commit the last step and its reward together. A second tab cannot serve the same plate twice.
export function takeTurn(dish: Dish, revision: number, event: Play) {
  return updateWallet((wallet) => {
    const book = readBook(wallet.kitchen);
    const round = book.pages[dish] ?? fresh;
    if (round.revision !== revision) return wallet;
    const next = play(dish, round, event);
    if (next === round) return wallet;
    book.pages[dish] = { ...next, revision: revision + 1 };
    const payout = event.type === "serve" && next.served ? reward(next) : 0;
    return { ...wallet, kitchen: book, balance: wallet.balance + payout };
  });
}

export function toggleSound() {
  return updateWallet((wallet) => {
    const book = readBook(wallet.kitchen);
    return { ...wallet, kitchen: { ...book, muted: !book.muted } };
  });
}
