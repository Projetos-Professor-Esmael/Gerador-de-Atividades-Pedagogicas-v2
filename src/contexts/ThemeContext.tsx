import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  PALETTES,
  getPalette,
  applyPalette,
  DEFAULT_LIGHT,
  DEFAULT_DARK,
  type Palette,
} from "../lib/themes";
import { loadStr, saveStr } from "../lib/storage";

interface ThemeCtx {
  paletteId: string;
  auto: boolean;
  palette: Palette;
  setPaletteId: (id: string) => void;
  setAuto: (a: boolean) => void;
}

const Ctx = createContext<ThemeCtx | null>(null);

function systemDark(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function resolve(auto: boolean, id: string): Palette {
  if (auto) return getPalette(systemDark() ? DEFAULT_DARK : DEFAULT_LIGHT);
  return getPalette(id);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [auto, setAutoState] = useState<boolean>(() => loadStr("auto", "1") === "1");
  const [paletteId, setPaletteIdState] = useState<string>(() =>
    loadStr("palette", DEFAULT_LIGHT)
  );
  const [palette, setPalette] = useState<Palette>(() => resolve(auto, paletteId));

  useEffect(() => {
    const p = resolve(auto, paletteId);
    setPalette(p);
    applyPalette(p);
  }, [auto, paletteId]);

  useEffect(() => {
    if (!auto) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      const p = resolve(true, paletteId);
      setPalette(p);
      applyPalette(p);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [auto, paletteId]);

  const setPaletteId = (id: string) => {
    setPaletteIdState(id);
    setAutoState(false);
    saveStr("palette", id);
    saveStr("auto", "0");
  };
  const setAuto = (a: boolean) => {
    setAutoState(a);
    saveStr("auto", a ? "1" : "0");
  };

  return (
    <Ctx.Provider value={{ paletteId, auto, palette, setPaletteId, setAuto }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme(): ThemeCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme must be used within ThemeProvider");
  return c;
}

export { PALETTES, DEFAULT_LIGHT, DEFAULT_DARK };
