import { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import ExamplesBar from "../components/ExamplesBar";
import { useIdMeta } from "../lib/useIdMeta";
import { loadStr, saveStr } from "../lib/storage";
import { shuffle } from "../lib/util";
import { BINGO_EXAMPLES } from "../lib/examples";
import { FOOTER } from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, RefreshCw } from "lucide-react";

const SIZE = 5;

export default function Bingo() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [text, setText] = useState<string>(() => loadStr("bingo-text", ""));
  const [card, setCard] = useState<string[]>([]);

  useEffect(() => {
    saveStr("bingo-text", text);
  }, [text]);

  const items = useMemo(
    () =>
      Array.from(
        new Set(
          text
            .split(/[\s,;]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        )
      ),
    [text]
  );

  const generate = () => {
    const pool = [...items];
    let n = 1;
    while (pool.length < SIZE * SIZE - 1) pool.push(String(n++));
    const chosen = shuffle(pool).slice(0, SIZE * SIZE - 1);
    const grid = [...chosen.slice(0, 12), "LIVRE", ...chosen.slice(12)];
    setCard(grid);
  };

  const exportPdf = () => {
    if (card.length === 0) return;
    const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape" });
    const PW = doc.internal.pageSize.getWidth();
    const PH = doc.internal.pageSize.getHeight();
    const m = 15;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("Bingo", m, m + 2);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(90);
    const sub = [idMeta.institution, idMeta.professor, idMeta.tema]
      .filter(Boolean)
      .join("   •   ");
    if (sub) doc.text(sub, m, m + 7);
    doc.setTextColor(0);
    doc.setLineWidth(0.3);
    doc.line(m, m + 10, PW - m, m + 10);
    const y0 = m + 16;
    const cell = Math.min((PW - 2 * m) / SIZE, (PH - y0 - 15) / SIZE);
    const gw = cell * SIZE;
    const sx = (PW - gw) / 2;
    doc.setFontSize(cell * 0.42);
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const v = card[r * SIZE + c];
        const x = sx + c * cell;
        const y = y0 + r * cell;
        if (v === "LIVRE") {
          doc.setFillColor(235, 225, 245);
          doc.rect(x, y, cell, cell, "F");
        }
        doc.setDrawColor(0);
        doc.rect(x, y, cell, cell);
        doc.text(v, x + cell / 2, y + cell / 2, {
          align: "center",
          baseline: "middle",
        });
      }
    }
    doc.setLineWidth(0.3);
    doc.line(m, PH - m, PW - m, PH - m);
    doc.setFontSize(8);
    doc.setTextColor(120);
    doc.text(FOOTER, m, PH - m + 4);
    doc.setTextColor(0);
    doc.save("bingo.pdf");
    askFeedback();
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Bingo</h1>
        <p className="text-sm text-muted">
          Cartela A4 horizontal com espaço livre no centro.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4">
        <label className="text-sm font-semibold text-ink">
          Itens (palavras ou números)
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          className="mt-2 w-full rounded-lg border border-line bg-surface2 p-3 text-sm text-ink outline-none focus:border-primary"
          placeholder="1 2 3 4 5 ... ou MAÇÃ BANANA LARANJA"
        />
        <div className="mt-2">
          <ExamplesBar examples={BINGO_EXAMPLES} onPick={setText} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={generate}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <RefreshCw size={16} /> Gerar bingo
          </button>
          <button
            onClick={exportPdf}
            disabled={card.length === 0}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-50"
          >
            <FileDown size={16} /> Baixar PDF
          </button>
        </div>
      </section>

      {card.length > 0 && (
        <section className="overflow-x-auto rounded-2xl border border-line bg-surface p-3">
          <div
            className="mx-auto grid w-max gap-1"
            style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(48px, 1fr))` }}
          >
            {card.map((v, i) => (
              <div
                key={i}
                className={`flex aspect-square items-center justify-center border border-ink/40 p-1 text-center text-sm font-semibold ${
                  v === "LIVRE" ? "bg-accent/30" : "bg-surface"
                }`}
              >
                {v}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
