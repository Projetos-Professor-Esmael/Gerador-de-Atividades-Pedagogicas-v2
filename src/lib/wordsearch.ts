export type WSLevel = "easy" | "medium" | "hard";

export interface PlacedWord {
  word: string;
  row: number;
  col: number;
  dr: number;
  dc: number;
}

export interface WSResult {
  size: number;
  grid: string[][];
  placed: PlacedWord[];
  unplaced: string[];
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function normalizeWords(raw: string, max = 60): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  raw
    .split(/[\s,;]+/)
    .map((w) => w.trim().toUpperCase())
    .filter((w) => w.length >= 2 && /^[A-ZÀ-Ý]+$/.test(w))
    .forEach((w) => {
      if (!seen.has(w)) {
        seen.add(w);
        out.push(w);
      }
    });
  return out.slice(0, max);
}

function dirsFor(level: WSLevel): [number, number][] {
  if (level === "easy") return [[0, 1], [1, 0]];
  if (level === "medium") return [[0, 1], [1, 0], [1, 1]];
  return [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [-1, -1], [-1, 1], [1, -1]];
}

function tryPlace(
  size: number,
  words: string[],
  dirs: [number, number][],
  attemptsPerWord: number
): { grid: (string | null)[][]; placed: PlacedWord[] } | null {
  const grid: (string | null)[][] = Array.from({ length: size }, () =>
    Array<string | null>(size).fill(null)
  );
  const placed: PlacedWord[] = [];
  for (const word of words) {
    let done = false;
    for (let a = 0; a < attemptsPerWord && !done; a++) {
      const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
      const maxR = dr > 0 ? size - word.length : size - 1;
      const minR = dr < 0 ? word.length - 1 : 0;
      const maxC = dc > 0 ? size - word.length : size - 1;
      const minC = dc < 0 ? word.length - 1 : 0;
      const r0 = minR + Math.floor(Math.random() * (maxR - minR + 1));
      const c0 = minC + Math.floor(Math.random() * (maxC - minC + 1));
      let ok = true;
      const cells: [number, number][] = [];
      for (let i = 0; i < word.length; i++) {
        const r = r0 + dr * i;
        const c = c0 + dc * i;
        const existing = grid[r][c];
        if (existing !== null && existing !== word[i]) {
          ok = false;
          break;
        }
        cells.push([r, c]);
      }
      if (!ok) continue;
      for (let i = 0; i < word.length; i++) grid[cells[i][0]][cells[i][1]] = word[i];
      placed.push({ word, row: r0, col: c0, dr, dc });
      done = true;
    }
    if (!done) return null;
  }
  return { grid, placed };
}

function fill(grid: (string | null)[][]): void {
  for (let r = 0; r < grid.length; r++)
    for (let c = 0; c < grid[r].length; c++)
      if (grid[r][c] === null)
        grid[r][c] = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
}

export function generateWordSearch(wordsRaw: string, level: WSLevel): WSResult {
  const words = normalizeWords(wordsRaw);
  if (words.length === 0) return { size: 0, grid: [], placed: [], unplaced: [] };
  const dirs = dirsFor(level);
  const longest = Math.max(...words.map((w) => w.length));
  const total = words.reduce((s, w) => s + w.length, 0);
  let baseSize = Math.max(longest + 2, Math.ceil(Math.sqrt(total * 1.8)), 11);
  baseSize = Math.min(baseSize, 30);
  const sorted = [...words].sort((a, b) => b.length - a.length);

  let best: { grid: (string | null)[][]; placed: PlacedWord[] } | null = null;
  let bestSize = baseSize;
  for (let size = baseSize; size <= baseSize + 8; size++) {
    for (let t = 0; t < 12; t++) {
      const res = tryPlace(size, sorted, dirs, 200);
      if (res && (!best || res.placed.length > best.placed.length)) {
        best = res;
        bestSize = size;
      }
      if (best && best.placed.length === sorted.length) break;
    }
    if (best && best.placed.length === sorted.length) break;
  }

  if (!best) {
    const size = baseSize + 8;
    const grid = Array.from({ length: size }, () =>
      Array<string | null>(size).fill(null)
    );
    const placed: PlacedWord[] = [];
    const unplaced: string[] = [];
    for (const word of sorted) {
      let done = false;
      for (let a = 0; a < 200 && !done; a++) {
        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
        const maxR = dr > 0 ? size - word.length : size - 1;
        const minR = dr < 0 ? word.length - 1 : 0;
        const maxC = dc > 0 ? size - word.length : size - 1;
        const minC = dc < 0 ? word.length - 1 : 0;
        const r0 = minR + Math.floor(Math.random() * (maxR - minR + 1));
        const c0 = minC + Math.floor(Math.random() * (maxC - minC + 1));
        let ok = true;
        const cells: [number, number][] = [];
        for (let i = 0; i < word.length; i++) {
          const r = r0 + dr * i;
          const c = c0 + dc * i;
          const ex = grid[r][c];
          if (ex !== null && ex !== word[i]) {
            ok = false;
            break;
          }
          cells.push([r, c]);
        }
        if (!ok) continue;
        for (let i = 0; i < word.length; i++) grid[cells[i][0]][cells[i][1]] = word[i];
        placed.push({ word, row: r0, col: c0, dr, dc });
        done = true;
      }
      if (!done) unplaced.push(word);
    }
    fill(grid);
    return { size, grid: grid as string[][], placed, unplaced };
  }

  const unplaced = sorted.filter((w) => !best!.placed.some((p) => p.word === w));
  fill(best.grid);
  return { size: bestSize, grid: best.grid as string[][], placed: best.placed, unplaced };
}
