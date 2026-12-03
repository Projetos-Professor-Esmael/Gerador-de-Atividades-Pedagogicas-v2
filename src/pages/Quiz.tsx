import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import ExamplesBar from "../components/ExamplesBar";
import { useIdMeta } from "../lib/useIdMeta";
import { loadStr, saveStr } from "../lib/storage";
import { parseQA } from "../lib/util";
import { QUIZ_EXAMPLES } from "../lib/examples";
import { A4, drawHeader, drawFooter, newDoc } from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, RefreshCw, Eye } from "lucide-react";

export default function Quiz() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [text, setText] = useState<string>(() => loadStr("quiz-text", ""));
  const [items, setItems] = useState<{ q: string; a: string }[]>([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    saveStr("quiz-text", text);
  }, [text]);

  const generate = () => {
    setItems(parseQA(text));
    setShow(false);
  };

  const exportPdf = () => {
    if (items.length === 0) return;
    const doc = newDoc();
    let y = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Quiz", A4.margin, y);
    y += 8;
    const colW = (A4.w - 2 * A4.margin - 10) / 2;
    const perCol = Math.ceil(items.length / 2);
    doc.setFontSize(10);
    for (let i = 0; i < items.length; i++) {
      const col = Math.floor(i / perCol);
      const row = i % perCol;
      let cy = y + row * 16;
      if (cy > A4.h - A4.margin - 24) continue;
      const x = A4.margin + col * (colW + 10);
      doc.setFont("helvetica", "bold");
      doc.text(`${i + 1}.`, x, cy);
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(items[i].q, colW - 6);
      doc.text(lines, x + 5, cy);
      const bottom = cy + lines.length * 5 + 3;
      doc.line(x, bottom, x + colW, bottom);
      doc.line(x, bottom + 7, x + colW, bottom + 7);
    }
    drawFooter(doc, 1, 2);
    doc.addPage();
    let y2 = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Gabarito", A4.margin, y2);
    y2 += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    for (let i = 0; i < items.length; i++) {
      if (y2 > A4.h - A4.margin - 10) {
        doc.addPage();
        y2 = A4.margin + 4;
      }
      doc.text(
        `${i + 1}. ${items[i].q}  ->  ${items[i].a}`,
        A4.margin,
        y2
      );
      y2 += 7;
    }
    drawFooter(doc, 2, 2);
    doc.save("quiz.pdf");
    askFeedback();
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Quiz</h1>
        <p className="text-sm text-muted">
          Perguntas e respostas. Formato: <code>pergunta;resposta</code>.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4">
        <label className="text-sm font-semibold text-ink">Perguntas</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          className="mt-2 w-full rounded-lg border border-line bg-surface2 p-3 text-sm text-ink outline-none focus:border-primary"
          placeholder={"Qual o maior planeta?;Júpiter\nQuantas cores tem o arco-íris?;Sete"}
        />
        <div className="mt-2">
          <ExamplesBar examples={QUIZ_EXAMPLES} onPick={setText} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={generate}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <RefreshCw size={16} /> Gerar quiz
          </button>
          <button
            onClick={() => setShow((s) => !s)}
            disabled={items.length === 0}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-50"
          >
            <Eye size={16} /> {show ? "Ocultar respostas" : "Mostrar respostas"}
          </button>
          <button
            onClick={exportPdf}
            disabled={items.length === 0}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-50"
          >
            <FileDown size={16} /> Baixar PDF
          </button>
        </div>
      </section>

      {items.length > 0 && (
        <section className="space-y-2">
          {items.map((it, i) => (
            <div
              key={i}
              className="rounded-xl border border-line bg-surface p-3 text-sm text-ink"
            >
              <p>
                <span className="font-semibold">{i + 1}.</span> {it.q}
              </p>
              {show && it.a && (
                <p className="mt-1 text-primary">Resposta: {it.a}</p>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
