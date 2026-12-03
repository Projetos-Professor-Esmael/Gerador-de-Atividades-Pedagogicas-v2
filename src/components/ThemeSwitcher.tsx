import { useState } from "react";
import { Palette as PaletteIcon, Check, MonitorSmartphone } from "lucide-react";
import { useTheme, PALETTES } from "../contexts/ThemeContext";

export default function ThemeSwitcher() {
  const { paletteId, auto, setPaletteId, setAuto, palette } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Trocar tema de cores"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-ink hover:bg-surface2"
      >
        <PaletteIcon size={18} className="text-primary" />
        <span className="hidden sm:inline">{palette.name}</span>
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div
            role="dialog"
            aria-label="Seletor de tema"
            className="absolute right-0 z-50 mt-2 w-[20rem] rounded-xl border border-line bg-surface p-3 shadow-xl"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">Tema visual</span>
              <button
                type="button"
                onClick={() => setAuto(true)}
                className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
                  auto
                    ? "bg-primary text-onprimary"
                    : "bg-surface2 text-muted hover:text-ink"
                }`}
              >
                <MonitorSmartphone size={14} /> Automático
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {PALETTES.map((p) => {
                const active = !auto && p.id === paletteId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPaletteId(p.id)}
                    title={p.name}
                    aria-label={p.name}
                    aria-pressed={active}
                    className={`relative flex aspect-square flex-col items-center justify-center rounded-lg border text-[9px] font-medium leading-tight ${
                      active ? "border-primary ring-2 ring-primary" : "border-line"
                    }`}
                    style={{ background: p.bg }}
                  >
                    <span className="flex gap-0.5">
                      {p.swatch.map((c, i) => (
                        <span
                          key={i}
                          className="h-2 w-2 rounded-full"
                          style={{ background: c }}
                        />
                      ))}
                    </span>
                    <span
                      className="mt-1 px-0.5 text-center"
                      style={{ color: p.ink }}
                    >
                      {p.name.length > 9 ? p.name.slice(0, 8) + "…" : p.name}
                    </span>
                    {active && (
                      <Check
                        size={14}
                        className="absolute right-0.5 top-0.5 text-primary"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
