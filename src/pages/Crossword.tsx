import { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import ExamplesBar from "../components/ExamplesBar";
import AssistantPanel from "../components/AssistantPanel";
import { useIdMeta } from "../lib/useIdMeta";
import { loadStr, saveStr } from "../lib/storage";
import {
  parseCrosswordInput,
  generateCrossword,
  type CWResult,
} from "../lib/crossword";
import { CW_EXAMPLES } from "../lib/examples";
import { A4, drawHeader, drawFooter, newDoc } from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, Eye, RefreshCw, Shuffle } from "lucide-react";

function drawCWGrid(
  doc: jsPDF,
  res: CWResult,
  x: number,
  y: number,
  cell: number,
  showLetters: boolean
) {
  for (let r = 0; r < res.height; r++) {
    for (let c = 0; c < res.width; c++) {
      const cellData = res.grid[r][c];
      if (!cellData) continue;
      const cx = x + c * cell;
      const cy = y + r * cell;
      doc.setDrawColor(0);
      doc.rect(cx, cy, cell, cell);
      if (cellData.number) {
        doc.setFontSize(Math.max(5, cell * 2.4));
        doc.text(String(cellData.number), cx + 0.5, cy + cell * 0.42);
      }
      if (showLetters && cellData.letter) {
        doc.setFontSize(Math.max(6, cell * 3));
        doc.text(cellData.letter, cx + cell / 2, cy + cell / 2, {
          align: "center",
          baseline: "middle",
        });
      }
    }
  }
}

function drawClues(
  doc: jsPDF,
  clues: { num: number; clue: string }[],
  x: number,
  y: number,
  colW: number,
  maxW: number
): number {
  doc.setFontSize(9);
  let cy = y;
  for (const cl of clues) {
    const text = `${cl.num}. ${cl.clue}`;
    const lines = doc.splitTextToSize(text, maxW);
    if (cy > A4.h - A4.margin - 10) {
      doc.addPage();
      cy = A4.margin + 4;
    }
    doc.text(lines, x, cy);
    cy += lines.length * 4 + 1.5;
  }
  return cy;
}

export default function Crossword() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [text, setText] = useState<string>(() => loadStr("cw-text", ""));
  const [result, setResult] = useState<CWResult | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);

  useEffect(() => {
    saveStr("cw-text", text);
  }, [text]);

  const generate = () => {
    const entries = parseCrosswordInput(text);
    if (entries.length === 0) {
      setResult(null);
      return;
    }
    setResult(generateCrossword(entries));
    setShowAnswers(false);
  };

  const exportPdf = () => {
    if (!result) return;
    const doc = newDoc();
    const cell = Math.min(
      180 / Math.max(result.width, result.height),
      10
    );
    const gridW = cell * result.width;
    const startX = (A4.w - gridW) / 2;

    // Page 1 — puzzle + clues
    let y = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Cruzadinha", A4.margin, y);
    y += 4;
    drawCWGrid(doc, result, startX, y, cell, false);
    const cluesY = y + cell * result.height + 6;
    const colW = (A4.w - 2 * A4.margin - 8) / 2;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Horizontais", A4.margin, cluesY);
    doc.text("Verticais", A4.margin + colW + 8, cluesY);
    drawClues(doc, result.across, A4.margin, cluesY + 5, colW, colW);
    drawClues(
      doc,
      result.down,
      A4.margin + colW + 8,
      cluesY + 5,
      colW,
      colW
    );
    drawFooter(doc, 1, 2);

    // Page 2 — answer key
    doc.addPage();
    let y2 = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Gabarito", A4.margin, y2);
    y2 += 4;
    drawCWGrid(doc, result, startX, y2, cell, true);
    drawFooter(doc, 2, 2);

    doc.save("cruzadinha.pdf");
    askFeedback();
  };

  const previewCell = useMemo(() => {
    if (!result) return null;
    return result.grid;
  }, [result]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Cruzadinha</h1>
        <p className="text-sm text-muted">
          Uma palavra por linha no formato <code>PALAVRA: dica</code>. Até 30
          palavras de até 25 letras.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4">
        <label className="text-sm font-semibold text-ink">
          Palavras e dicas
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          className="mt-2 w-full rounded-lg border border-line bg-surface2 p-3 text-sm text-ink outline-none focus:border-primary"
          placeholder={"CASA: onde moramos\nÁRVORE: planta grande\nGATO: animal que mia"}
        />
        <div className="mt-2">
          <ExamplesBar examples={CW_EXAMPLES} onPick={setText} label="Exemplo" />
        </div>

        <AssistantPanel format="entries" onResult={setText} />

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={generate}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <RefreshCw size={16} /> Gerar cruzadinha
          </button>
          <button
            onClick={exportPdf}
            disabled={!result}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-50"
          >
            <FileDown size={16} /> Baixar PDF
          </button>
        </div>
      </section>

      {result && (
        <section className="space-y-3">
          {result.unplaced.length > 0 && (
            <p className="rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">
              Sem cruzamento possível para: {result.unplaced.join(", ")}.
              Clique em <strong>Embaralhar de novo</strong>.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={generate}
              className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:bg-surface2"
            >
              <Shuffle size={16} /> Embaralhar de novo
            </button>
            <button
              onClick={() => setShowAnswers((s) => !s)}
              className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:bg-surface2"
            >
              <Eye size={16} /> {showAnswers ? "Ocultar respostas" : "Mostrar respostas"}
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-line bg-surface p-3">
            <div
              className="mx-auto grid w-max"
              style={{
                gridTemplateColumns: `repeat(${result.width}, minmax(0, 1fr))`,
              }}
            >
              {previewCell!.map((row, r) =>
                row.map((cellData, c) => {
                  if (!cellData)
                    return (
                      <div
                        key={`${r},${c}`}
                        className="aspect-square w-[clamp(18px,5vw,30px)]"
                      />
                    );
                  return (
                    <div
                      key={`${r},${c}`}
                      className="relative flex aspect-square w-[clamp(18px,5vw,30px)] items-center justify-center border border-ink/70 bg-surface text-[clamp(9px,2.6vw,16px)] font-semibold text-ink"
                    >
                      {cellData.number && (
                        <span className="absolute left-0.5 top-0 text-[8px] leading-none text-muted">
                          {cellData.number}
                        </span>
                      )}
                      {showAnswers && cellData.letter}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-surface p-3">
              <h3 className="text-sm font-bold text-ink">Horizontais</h3>
              <ol className="mt-1 space-y-1 text-sm text-ink">
                {result.across.map((cl) => (
                  <li key={`a${cl.num}`}>
                    <span className="font-semibold">{cl.num}.</span> {cl.clue}
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-xl border border-line bg-surface p-3">
              <h3 className="text-sm font-bold text-ink">Verticais</h3>
              <ol className="mt-1 space-y-1 text-sm text-ink">
                {result.down.map((cl) => (
                  <li key={`d${cl.num}`}>
                    <span className="font-semibold">{cl.num}.</span> {cl.clue}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
