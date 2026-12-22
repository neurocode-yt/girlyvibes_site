// Each vase is filled from the base upwards. Its last entry is the visible top flower.
export type Vase = number[];
export type Board = Vase[];
type Move = { from: number; to: number };

export function topCount(vase: Vase) {
  let start = vase.length;
  while (start > 0 && vase[start - 1] === vase.at(-1)) start--;
  return vase.length - start;
}

export function bouquet(vase: Vase, size: number) {
  return vase.length === size && topCount(vase) === size;
}

export function fits(source: Vase, target: Vase, size: number) {
  return (
    source !== target &&
    source.length > 0 &&
    !bouquet(source, size) &&
    (!target.length || source.at(-1) === target.at(-1)) &&
    target.length + topCount(source) <= size
  );
}

export function transfer(board: Board, { from, to }: Move): Board {
  const next = board.slice();
  const count = topCount(board[from]);
  next[from] = board[from].slice(0, -count);
  next[to] = board[to].concat(board[from].slice(-count));
  return next;
}

// A hint must lead all the way to a solution, even after a detour.
// Swapping identical or empty vases makes no new puzzle. Excluding
// those moves also means each step either merges runs or uses a spare.
export function suggest(board: Board, size: number): Move | undefined {
  const seen = new Set<string>();

  function search(current: Board): Move | undefined {
    const key = current
      .map((vase) => vase.join(""))
      .sort()
      .join("|");
    if (seen.has(key)) return;
    seen.add(key);

    const spare = current.findIndex((vase) => !vase.length);
    const choices: Move[] = [];
    current.forEach((source, from) => {
      if (!source.length || bouquet(source, size)) return;
      current.forEach((target, to) => {
        if (!target.length && (to !== spare || topCount(source) === source.length)) return;
        if (fits(source, target, size)) choices.push({ from, to });
      });
    });
    // Prioritize completing a vase over starting a new one.
    choices.sort((a, b) => current[b.to].length - current[a.to].length);
    return choices.find((move) => {
      const next = transfer(current, move);
      return next.every((vase) => !vase.length || bouquet(vase, size)) || search(next);
    });
  }

  return search(board);
}

export function deal(colors: number, size: number): Board {
  const deck = Array.from({ length: colors * size }, (_, i) => i % colors);
  for (let attempt = 0; attempt < 32; attempt++) {
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const board = Array.from({ length: colors }, (_, i) => deck.slice(i * size, (i + 1) * size));
    if (board.some((vase) => bouquet(vase, size))) continue;
    board.push([], []);
    if (suggest(board, size)) return board;
  }

  // A cyclic top row can always be resolved with a single spare.
  const cycle = Array.from({ length: colors }, (_, color) => [
    ...Array(size - 1).fill(color),
    (color + 1) % colors,
  ]);
  return [...cycle, [], []];
}
