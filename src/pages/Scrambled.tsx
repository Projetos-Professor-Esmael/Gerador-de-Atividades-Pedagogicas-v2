import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import ExamplesBar from "../components/ExamplesBar";
import { useIdMeta } from "../lib/useIdMeta";
import { loadStr, saveStr } from "../lib/storage";
import { normalizeWords } from "../lib/wordsearch";
import { scrambleWord } from "../lib/util";
import { SCRAMBLE_EXAMPLES } from "../lib/examples";
import { A4, drawHeader, drawFooter, newDoc } from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, RefreshCw, Eye } from "lucide-react";

export default function Scrambled() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [text, setText] = useState<string>(() => loadStr("scr-text", ""));
  const [words, setWords] = useState<string[]>([]);
  const [scrambled, setScrambled] = useState<string[]>([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    saveStr("scr-text", text);
  }, [text]);

  const generate = () => {
    const w = normalizeWords(text, 60);
    setWords(w);
    setScrambled(w.map(scrambleWord));
    setShow(false);
  };

  const exportPdf = () => {
    if (words.length === 0) return;
    const doc = newDoc();
    let y = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Palavras embaralhadas", A4.margin, y);
    y += 8;
    const colW = (A4.w - 2 * A4.margin - 10) / 2;
    const perCol = Math.ceil(words.length / 2);
    doc.setFontSize(11);
    for (let i = 0; i < scrambled.length; i++) {
      const col = Math.floor(i / perCol);
      const row = i % perCol;
      const cy = y + row * 11;
      if (cy > A4.h - A4.margin - 18) continue;
      const x = A4.margin + col * (colW + 10);
      doc.text(`${i + 1}. ${scrambled[i]}`, x, cy);
      doc.line(x, cy + 3, x + colW, cy + 3);
    }
    drawFooter(doc, 1, 2);
    doc.addPage();
    let y2 = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Gabarito", A4.margin, y2);
    y2 += 7;
    doc.setFontSize(11);
    for (let i = 0; i < words.length; i++) {
      if (y2 > A4.h - A4.margin - 10) {
        doc.addPage();
        y2 = A4.margin + 4;
      }
      doc.text(`${i + 1}. ${words[i]}`, A4.margin, y2);
      y2 += 7;
    }
    drawFooter(doc, 2, 2);
    doc.save("palavras-embaralhadas.pdf");
    askFeedback();
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Palavras embaralhadas</h1>
        <p className="text-sm text-muted">
          Reordene as letras para formar a palavra certa.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4">
        <label className="text-sm font-semibold text-ink">Palavras</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          className="mt-2 w-full rounded-lg border border-line bg-surface2 p-3 text-sm text-ink outline-none focus:border-primary"
          placeholder="GATO CACHORRO PÁSSARO PEIXE"
        />
        <div className="mt-2">
          <ExamplesBar examples={SCRAMBLE_EXAMPLES} onPick={setText} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={generate}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <RefreshCw size={16} /> Embaralhar
          </button>
          <button
            onClick={() => setShow((s) => !s)}
            disabled={words.length === 0}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-50"
          >
            <Eye size={16} /> {show ? "Ocultar" : "Mostrar"}
          </button>
          <button
            onClick={exportPdf}
            disabled={words.length === 0}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-50"
          >
            <FileDown size={16} /> Baixar PDF
          </button>
        </div>
      </section>

      {words.length > 0 && (
        <section className="grid gap-3 sm:grid-cols-2">
          {scrambled.map((s, i) => (
            <div
              key={i}
              className="rounded-xl border border-line bg-surface p-3 text-sm"
            >
              <span className="font-semibold text-muted">{i + 1}.</span>{" "}
              <span className="ml-2 font-bold tracking-widest text-ink">
                {s}
              </span>
              {show && <span className="ml-2 text-primary">{words[i]}</span>}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
