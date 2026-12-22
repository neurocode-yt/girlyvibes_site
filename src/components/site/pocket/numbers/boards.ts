import { shuffle } from "../play";

function pick<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

// Each five-clue mask determines this 4×4 solution uniquely. Relabeling
// digits, transposing and exchanging rows/columns within bands/stacks
// preserve uniqueness. Easier boards get extra clues.
const pattern = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1];
const masks = [
  [3, 4, 6, 8, 9],
  [4, 6, 7, 8, 11],
  [1, 6, 8, 11, 12],
  [0, 3, 6, 10, 13],
  [0, 7, 10, 11, 13],
  [1, 3, 4, 9, 14],
  [1, 2, 9, 12, 14],
  [1, 5, 6, 11, 14],
];
function bands() {
  return shuffle([shuffle([0, 1]), shuffle([2, 3])]).flat();
}

export function sudokuBoard(level: number) {
  const digits = shuffle([1, 2, 3, 4]);
  const clues = pick(masks);
  const rows = bands();
  const columns = bands();
  const transpose = Math.random() < 0.5;
  const layout = rows.flatMap((r) => columns.map((c) => (transpose ? c * 4 + r : r * 4 + c)));
  const solution = layout.map((index) => digits[pattern[index] - 1]);
  const blanks = shuffle(layout.filter((i) => !clues.includes(i))).slice(0, [6, 9, 11][level - 1]);
  const grid = layout.map((index, i) => (blanks.includes(index) ? 0 : solution[i]));
  return { solution, grid };
}

export function macaronRounds(level: number) {
  const count = level + 1;
  const limit = [9, 12, 18][level - 1];
  const size = [9, 12, 16][level - 1];
  const rounds: { values: number[]; target: number }[] = [];
  for (let i = 0; i < level + 2; i++) {
    const pool = shuffle(Array.from({ length: limit }, (_, index) => index + 1));
    const values = pool.slice(0, size);
    let target = values.slice(0, count).reduce((sum, x) => sum + x, 0);
    // Replacing exactly one distinct ingredient guarantees a new target.
    if (target === rounds.at(-1)?.target) target += values[count] - values[0];
    rounds.push({ values: shuffle(values), target });
  }
  return rounds;
}

export function flowerTrail(level: number) {
  const side = level + 2;
  const step = level === 3 ? pick([3, 4, 5]) : level;
  const path = Array.from({ length: side * side }, (_, i) =>
    Math.floor(i / side) % 2 ? i + side - 1 - 2 * (i % side) : i,
  );
  // Bend a snake into a different continuous route. Join its head to a
  // neighbor and reverse the prefix before that neighbor to avoid a loop.
  for (let k = 0; k < path.length * 2; k++) {
    const head = path[0];
    const row = Math.floor(head / side);
    const col = head % side;
    const neighbors = path
      .slice(2)
      .filter(
        (cell) => Math.abs(row - Math.floor(cell / side)) + Math.abs(col - (cell % side)) === 1,
      );
    const pivot = path.indexOf(pick(neighbors));
    path.unshift(...path.splice(0, pivot).reverse());
    if (Math.random() < 0.5) path.reverse();
  }
  return { side, path, step, values: path.map((_, cell) => (1 + path.indexOf(cell)) * step) };
}
