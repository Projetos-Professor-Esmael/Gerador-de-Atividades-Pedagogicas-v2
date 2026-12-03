export default function ExamplesBar({
  examples,
  onPick,
  label = "Usar exemplo",
}: {
  examples: string[];
  onPick: (text: string) => void;
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted">{label}:</span>
      {examples.map((ex, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onPick(ex)}
          className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink hover:bg-surface2"
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}
