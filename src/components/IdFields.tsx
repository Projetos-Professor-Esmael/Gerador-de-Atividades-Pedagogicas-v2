import type { IdMeta } from "../lib/pdf";

export default function IdFields({
  value,
  onChange,
}: {
  value: IdMeta;
  onChange: (m: IdMeta) => void;
}) {
  const set = (k: keyof IdMeta, v: string) => onChange({ ...value, [k]: v });
  const field =
    "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-primary";
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <label className="flex flex-col gap-1 text-xs font-medium text-muted">
        Instituição
        <input
          className={field}
          value={value.institution}
          onChange={(e) => set("institution", e.target.value)}
          placeholder="Ex.: Escola Municipal..."
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-muted">
        Professor(a)
        <input
          className={field}
          value={value.professor}
          onChange={(e) => set("professor", e.target.value)}
          placeholder="Ex.: Profª Maria"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-muted">
        Tema
        <input
          className={field}
          value={value.tema}
          onChange={(e) => set("tema", e.target.value)}
          placeholder="Ex.: Animais"
        />
      </label>
    </div>
  );
}
