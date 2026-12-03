import { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import ExamplesBar from "../components/ExamplesBar";
import AssistantPanel from "../components/AssistantPanel";
import { useIdMeta } from "../lib/useIdMeta";
import { loadStr, saveStr } from "../lib/storage";
import {
  generateWordSearch,
  type WSLevel,
  type WSResult,
} from "../lib/wordsearch";
import { WS_EXAMPLES } from "../lib/examples";
import {
  A4,
  drawHeader,
  drawFooter,
  newDoc,
} from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, Eye, Eraser, RefreshCw } from "lucide-react";

const LEVELS: { id: WSLevel; label: string; hint: string }[] = [
  { id: "easy", label: "Fácil", hint: "Horizontal e vertical" },
  { id: "medium", label: "Médio", hint: "Inclui diagonal" },
  { id: "hard", label: "Difícil", hint: "Inclui reverso" },
];

function drawWSGrid(
  doc: jsPDF,
  grid: string[][],
  x: number,
  y: number,
  cell: number,
  highlight?: Set<string>
) {
  const size = grid.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cx = x + c * cell;
      const cy = y + r * cell;
      if (highlight && highlight.has(`${r},${c}`)) {
        doc.setFillColor(220, 225, 245);
        doc.rect(cx, cy, cell, cell, "F");
      }
      doc.setDrawColor(175);
      doc.rect(cx, cy, cell, cell);
      doc.setFontSize(cell * 2.1);
      doc.text(grid[r][c], cx + cell / 2, cy + cell / 2, {
        align: "center",
        baseline: "middle",
      });
    }
  }
}

export default function WordSearch() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [text, setText] = useState<string>(() => loadStr("ws-text", ""));
  const [level, setLevel] = useState<WSLevel>(() =>
    (loadStr("ws-level", "easy") as WSLevel)
  );
  const [result, setResult] = useState<WSResult | null>(null);
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [showAnswers, setShowAnswers] = useState(false);

  useEffect(() => {
    saveStr("ws-text", text);
  }, [text]);
  useEffect(() => {
    saveStr("ws-level", level);
  }, [level]);

  const placedSet = useMemo(() => {
    const s = new Set<string>();
    result?.placed.forEach((p) => {
      for (let i = 0; i < p.word.length; i++) {
        s.add(`${p.row + p.dr * i},${p.col + p.dc * i}`);
      }
    });
    return s;
  }, [result]);

  const generate = () => {
    const res = generateWordSearch(text, level);
    setResult(res);
    setMarked(new Set());
    setShowAnswers(false);
  };

  const toggle = (key: string) => {
    setMarked((prev) => {
      const n = new Set(prev);
      if (n.has(key)) n.delete(key);
      else n.add(key);
      return n;
    });
  };

  const exportPdf = () => {
    if (!result) return;
    const doc = newDoc();
    const size = result.size;
    const cell = Math.min((A4.w - 2 * A4.margin) / size, 9);
    const gridW = cell * size;
    const startX = (A4.w - gridW) / 2;

    // Page 1
    let y = drawHeader(doc, idMeta);
    const words = result.placed.map((p) => p.word);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Palavras:", A4.margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const perCol = Math.max(1, Math.ceil(words.length / 3));
    const colW = (A4.w - 2 * A4.margin) / 3;
    for (let i = 0; i < words.length; i++) {
      const col = Math.floor(i / perCol);
      const row = i % perCol;
      doc.text(`${i + 1}. ${words[i]}`, A4.margin + col * colW, y + row * 5);
    }
    y += perCol * 5 + 6;
    drawWSGrid(doc, result.grid, startX, y, cell);
    drawFooter(doc, 1, 2);

    // Page 2 - answer key
    doc.addPage();
    let y2 = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Gabarito", A4.margin, y2);
    y2 += 6;
    drawWSGrid(doc, result.grid, startX, y2, cell, placedSet);
    drawFooter(doc, 2, 2);

    doc.save("caca-palavras.pdf");
    askFeedback();
  };

  const wordCount = text
    .split(/[\s,;]+/)
    .map((w) => w.trim())
    .filter(Boolean).length;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Caça-palavras</h1>
        <p className="text-sm text-muted">
          Até 60 palavras. Grade A4 com letras de tamanho fixo e gabarito.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4">
        <label className="text-sm font-semibold text-ink">
          Palavras (separadas por espaço, vírgula ou linha)
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          className="mt-2 w-full rounded-lg border border-line bg-surface2 p-3 text-sm text-ink outline-none focus:border-primary"
          placeholder="CASA ÁRVORE GATO CACHORRO SOL LUA ESTRELA"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <ExamplesBar examples={WS_EXAMPLES} onPick={setText} />
          <span className="text-xs text-muted">{wordCount} palavras</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLevel(l.id)}
              title={l.hint}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                level === l.id
                  ? "border-primary bg-primary text-onprimary"
                  : "border-line bg-surface2 text-ink hover:bg-surface"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        <AssistantPanel format="words" onResult={setText} />

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={generate}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <RefreshCw size={16} /> Gerar caça-palavras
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
              Não foi possível encaixar: {result.unplaced.join(", ")}. Reduza a
              lista ou tente um nível mais fácil.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowAnswers((s) => !s)}
              className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:bg-surface2"
            >
              <Eye size={16} /> {showAnswers ? "Ocultar respostas" : "Mostrar respostas"}
            </button>
            <button
              onClick={() => setMarked(new Set())}
              className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:bg-surface2"
            >
              <Eraser size={16} /> Limpar marcação
            </button>
            <span className="text-xs text-muted">
              Toque nas letras para marcar (prévia jogável).
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-line bg-surface p-3">
            <div
              className="mx-auto grid w-full max-w-2xl select-none"
              style={{
                gridTemplateColumns: `repeat(${result.size}, minmax(0,1fr))`,
              }}
            >
              {result.grid.map((row, r) =>
                row.map((ch, c) => {
                  const key = `${r},${c}`;
                  const isAnswer = showAnswers && placedSet.has(key);
                  const isMarked = marked.has(key);
                  return (
                    <button
                      key={key}
                      onClick={() => toggle(key)}
                      className={`aspect-square flex items-center justify-center border border-line text-[clamp(8px,2.4vw,15px)] font-semibold ${
                        isAnswer
                          ? "bg-accent/30 text-ink"
                          : isMarked
                          ? "bg-primary text-onprimary"
                          : "bg-surface text-ink hover:bg-surface2"
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
