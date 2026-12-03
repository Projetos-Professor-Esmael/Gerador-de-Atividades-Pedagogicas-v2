export interface CWEntry {
  word: string;
  clue: string;
}

export interface CWClue {
  num: number;
  clue: string;
  answer: string;
}

export interface CWCell {
  letter: string;
  number?: number;
}

export interface CWResult {
  width: number;
  height: number;
  grid: (CWCell | null)[][];
  across: CWClue[];
  down: CWClue[];
  unplaced: string[];
}

export function parseCrosswordInput(raw: string): CWEntry[] {
  const out: CWEntry[] = [];
  const seen = new Set<string>();
  raw
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((line) => {
      const idx = line.indexOf(":");
      let word: string;
      let clue: string;
      if (idx >= 0) {
        word = line.slice(0, idx).trim();
        clue = line.slice(idx + 1).trim();
      } else {
        word = line;
        clue = "";
      }
      word = word
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .replace(/[^A-Za-z]/g, "")
        .toUpperCase();
      if (word.length < 2 || word.length > 25) return;
      if (seen.has(word)) return;
      seen.add(word);
      out.push({ word, clue });
    });
  return out.slice(0, 30);
}

interface Placed {
  word: string;
  clue: string;
  r: number;
  c: number;
  orient: "across" | "down";
  cells: [number, number][];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function placeWord(map: Map<string, string>, placed: Placed[], p: Placed): void {
  p.cells.forEach(([r, c], t) => map.set(`${r},${c}`, p.word[t]));
  placed.push(p);
}

function findBestPlacement(
  map: Map<string, string>,
  placed: Placed[],
  word: string,
  clue: string
): Placed | null {
  let best: { placed: Placed; score: number } | null = null;
  for (const prev of placed) {
    for (let i = 0; i < prev.word.length; i++) {
      const [pr, pc] = prev.cells[i];
      const letter = prev.word[i];
      for (let j = 0; j < word.length; j++) {
        if (word[j] !== letter) continue;
        const orient: "across" | "down" = prev.orient === "across" ? "down" : "across";
        const cells: [number, number][] = [];
        let ok = true;
        for (let t = 0; t < word.length; t++) {
          const r = orient === "across" ? pr : pr - j + t;
          const c = orient === "across" ? pc - j + t : pc;
          cells.push([r, c]);
        }
        let intersections = 0;
        for (let t = 0; t < word.length; t++) {
          const [r, c] = cells[t];
          const key = `${r},${c}`;
          if (map.has(key)) {
            if (map.get(key) !== word[t]) {
              ok = false;
              break;
            }
            intersections++;
          } else {
            const pr2 = orient === "across" ? 1 : 0;
            const pc2 = orient === "across" ? 0 : 1;
            if (map.has(`${r + pr2},${c + pc2}`) || map.has(`${r - pr2},${c - pc2}`)) {
              ok = false;
              break;
            }
          }
        }
        if (!ok) continue;
        const dr = orient === "across" ? 0 : 1;
        const dc = orient === "across" ? 1 : 0;
        const [fr, fc] = cells[0];
        const [lr, lc] = cells[word.length - 1];
        if (map.has(`${fr - dr},${fc - dc}`) || map.has(`${lr + dr},${lc + dc}`)) continue;
        if (!best || intersections > best.score) {
          best = {
            placed: { word, clue, r: cells[0][0], c: cells[0][1], orient, cells },
            score: intersections,
          };
        }
      }
    }
  }
  return best ? best.placed : null;
}

function buildResult(
  map: Map<string, string>,
  placed: Placed[],
  unplaced: string[]
): CWResult {
  let minR = Infinity,
    maxR = -Infinity,
    minC = Infinity,
    maxC = -Infinity;
  for (const key of map.keys()) {
    const [r, c] = key.split(",").map(Number);
    minR = Math.min(minR, r);
    maxR = Math.max(maxR, r);
    minC = Math.min(minC, c);
    maxC = Math.max(maxC, c);
  }
  const width = maxC - minC + 1;
  const height = maxR - minR + 1;
  const grid: (CWCell | null)[][] = Array.from({ length: height }, () =>
    Array<CWCell | null>(width).fill(null)
  );
  for (const key of map.keys()) {
    const [r, c] = key.split(",").map(Number);
    grid[r - minR][c - minC] = { letter: map.get(key)! };
  }
  let counter = 0;
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const cell = grid[r][c];
      if (!cell) continue;
      const left = c > 0 ? grid[r][c - 1] : null;
      const up = r > 0 ? grid[r - 1][c] : null;
      if (!left || !up) cell.number = ++counter;
    }
  }
  const across: CWClue[] = [];
  const down: CWClue[] = [];
  for (const p of placed) {
    const sr = p.r - minR;
    const sc = p.c - minC;
    const num = grid[sr][sc]?.number ?? 0;
    const text = p.clue ? p.clue : `(${p.word.length} letras)`;
    if (p.orient === "across") across.push({ num, clue: text, answer: p.word });
    else down.push({ num, clue: text, answer: p.word });
  }
  across.sort((a, b) => a.num - b.num);
  down.sort((a, b) => a.num - b.num);
  return { width, height, grid, across, down, unplaced };
}

export function generateCrossword(entriesIn: CWEntry[]): CWResult {
  const entries = entriesIn.filter((e) => e.word.length >= 2);
  if (entries.length === 0)
    return { width: 0, height: 0, grid: [], across: [], down: [], unplaced: [] };
  let bestResult: CWResult | null = null;
  let bestScore = -1;
  const restarts = Math.min(40, 12 + entries.length);
  for (let restart = 0; restart < restarts; restart++) {
    const order = shuffle(entries);
    const map = new Map<string, string>();
    const placed: Placed[] = [];
    const first = order[0];
    const cells0: [number, number][] = [];
    for (let i = 0; i < first.word.length; i++) cells0.push([0, i]);
    placeWord(map, placed, {
      word: first.word,
      clue: first.clue,
      r: 0,
      c: 0,
      orient: "across",
      cells: cells0,
    });
    const unplaced: string[] = [];
    for (let k = 1; k < order.length; k++) {
      const e = order[k];
      const cand = findBestPlacement(map, placed, e.word, e.clue);
      if (cand) placeWord(map, placed, cand);
      else unplaced.push(e.word);
    }
    const result = buildResult(map, placed, unplaced);
    const score = placed.length * 1000 + result.across.length + result.down.length;
    if (score > bestScore) {
      bestScore = score;
      bestResult = result;
    }
  }
  return bestResult!;
}
