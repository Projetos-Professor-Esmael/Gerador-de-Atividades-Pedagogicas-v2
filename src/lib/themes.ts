export interface Palette {
  id: string;
  name: string;
  mode: "light" | "dark";
  bg: string;
  surface: string;
  surface2: string;
  ink: string;
  muted: string;
  primary: string;
  onprimary: string;
  accent: string;
  line: string;
  swatch: string[];
}

export const PALETTES: Palette[] = [
  { id: "padrao", name: "Padrão", mode: "light", bg: "#f6f7fb", surface: "#ffffff", surface2: "#eef1f8", ink: "#1f2430", muted: "#6b7280", primary: "#4f46e5", onprimary: "#ffffff", accent: "#db2777", line: "#e3e7f0", swatch: ["#4f46e5", "#db2777", "#f6f7fb"] },
  { id: "lilas", name: "Lilás", mode: "light", bg: "#faf5ff", surface: "#ffffff", surface2: "#f3e8ff", ink: "#2e1065", muted: "#7c6ba8", primary: "#7c3aed", onprimary: "#ffffff", accent: "#c026d3", line: "#ece3f7", swatch: ["#7c3aed", "#c026d3", "#faf5ff"] },
  { id: "rosa-choque", name: "Rosa-choque", mode: "light", bg: "#fff1f5", surface: "#ffffff", surface2: "#ffe4ec", ink: "#500724", muted: "#9d5470", primary: "#db2777", onprimary: "#ffffff", accent: "#f43f5e", line: "#fbcfe0", swatch: ["#db2777", "#f43f5e", "#fff1f5"] },
  { id: "branco-puro", name: "Branco puro", mode: "light", bg: "#ffffff", surface: "#ffffff", surface2: "#f3f4f6", ink: "#0b0f19", muted: "#6b7280", primary: "#111827", onprimary: "#ffffff", accent: "#2563eb", line: "#e5e7eb", swatch: ["#111827", "#2563eb", "#ffffff"] },
  { id: "rustico", name: "Rústico", mode: "light", bg: "#fbf7f0", surface: "#fffdf9", surface2: "#f3ead9", ink: "#3b2f1e", muted: "#8a7558", primary: "#b45309", onprimary: "#ffffff", accent: "#15803d", line: "#e7dcc8", swatch: ["#b45309", "#15803d", "#fbf7f0"] },
  { id: "pastel-ceu", name: "Pastel Céu", mode: "light", bg: "#f0f9ff", surface: "#ffffff", surface2: "#e0f2fe", ink: "#0c4a6e", muted: "#5b87a0", primary: "#0ea5e9", onprimary: "#ffffff", accent: "#8b5cf6", line: "#cdeafe", swatch: ["#0ea5e9", "#8b5cf6", "#f0f9ff"] },
  { id: "pastel-menta", name: "Pastel Menta", mode: "light", bg: "#f0fdfa", surface: "#ffffff", surface2: "#d1fae5", ink: "#064e3b", muted: "#5b8a7e", primary: "#10b981", onprimary: "#ffffff", accent: "#14b8a6", line: "#c7f0e3", swatch: ["#10b981", "#14b8a6", "#f0fdfa"] },
  { id: "pastel-peca", name: "Pastel Pêssego", mode: "light", bg: "#fff7ed", surface: "#ffffff", surface2: "#ffedd5", ink: "#7c2d12", muted: "#b06a45", primary: "#fb923c", onprimary: "#ffffff", accent: "#f472b6", line: "#fed7aa", swatch: ["#fb923c", "#f472b6", "#fff7ed"] },
  { id: "pastel-lilas", name: "Pastel Lilás", mode: "light", bg: "#faf5ff", surface: "#ffffff", surface2: "#f3e8ff", ink: "#4c1d95", muted: "#8b6fb0", primary: "#a78bfa", onprimary: "#ffffff", accent: "#f0abfc", line: "#e9d8fd", swatch: ["#a78bfa", "#f0abfc", "#faf5ff"] },
  { id: "pastel-limao", name: "Pastel Limão", mode: "light", bg: "#f7fee7", surface: "#ffffff", surface2: "#ecfccb", ink: "#3f6212", muted: "#6f8a3f", primary: "#84cc16", onprimary: "#ffffff", accent: "#22c55e", line: "#d9f099", swatch: ["#84cc16", "#22c55e", "#f7fee7"] },
  { id: "escuro", name: "Escuro", mode: "dark", bg: "#0f1117", surface: "#171a23", surface2: "#1f2430", ink: "#e7eaf3", muted: "#9aa3b8", primary: "#6366f1", onprimary: "#ffffff", accent: "#ec4899", line: "#2a2f3d", swatch: ["#6366f1", "#ec4899", "#0f1117"] },
  { id: "preto-classico", name: "Preto clássico", mode: "dark", bg: "#000000", surface: "#0a0a0a", surface2: "#141414", ink: "#f5f5f5", muted: "#a3a3a3", primary: "#fafafa", onprimary: "#000000", accent: "#ef4444", line: "#262626", swatch: ["#fafafa", "#ef4444", "#000000"] },
  { id: "night", name: "Night", mode: "dark", bg: "#0b1120", surface: "#111a2e", surface2: "#16223c", ink: "#e2e8f0", muted: "#93a4c3", primary: "#3b82f6", onprimary: "#ffffff", accent: "#22d3ee", line: "#1e2a44", swatch: ["#3b82f6", "#22d3ee", "#0b1120"] },
  { id: "floresta", name: "Floresta", mode: "dark", bg: "#07140e", surface: "#0d2017", surface2: "#123026", ink: "#e6f4ec", muted: "#8fae9c", primary: "#22c55e", onprimary: "#04240f", accent: "#a3e635", line: "#19392b", swatch: ["#22c55e", "#a3e635", "#07140e"] },
  { id: "vinho", name: "Vinho", mode: "dark", bg: "#160a10", surface: "#221019", surface2: "#2e1622", ink: "#f6e6ec", muted: "#b08a98", primary: "#e11d48", onprimary: "#ffffff", accent: "#f59e0b", line: "#3a1d2b", swatch: ["#e11d48", "#f59e0b", "#160a10"] },
];

export const DEFAULT_LIGHT = "padrao";
export const DEFAULT_DARK = "escuro";

export function getPalette(id: string): Palette {
  return PALETTES.find((p) => p.id === id) ?? PALETTES[0];
}

export function applyPalette(p: Palette): void {
  const root = document.documentElement;
  root.style.setProperty("--color-bg", p.bg);
  root.style.setProperty("--color-surface", p.surface);
  root.style.setProperty("--color-surface2", p.surface2);
  root.style.setProperty("--color-ink", p.ink);
  root.style.setProperty("--color-muted", p.muted);
  root.style.setProperty("--color-primary", p.primary);
  root.style.setProperty("--color-onprimary", p.onprimary);
  root.style.setProperty("--color-accent", p.accent);
  root.style.setProperty("--color-line", p.line);
  root.style.colorScheme = p.mode;
}
