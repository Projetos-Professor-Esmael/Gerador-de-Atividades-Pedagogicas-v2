export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function parsePairs(raw: string): { left: string; right: string }[] {
  return raw
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/[;|]/).map((s) => s.trim());
      return { left: parts[0] ?? "", right: parts[1] ?? "" };
    })
    .filter((p) => p.left);
}

export function parseQA(raw: string): { q: string; a: string }[] {
  return raw
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/[;|]/).map((s) => s.trim());
      return { q: parts[0] ?? "", a: parts[1] ?? "" };
    })
    .filter((p) => p.q);
}

export function scrambleWord(word: string): string {
  if (word.length < 2) return word;
  const letters = word.split("");
  let out = shuffle(letters).join("");
  let guard = 0;
  while (out === word && guard < 20) {
    out = shuffle(letters).join("");
    guard++;
  }
  return out;
}
