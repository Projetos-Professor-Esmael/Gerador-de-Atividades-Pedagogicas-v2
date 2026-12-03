import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import ExamplesBar from "../components/ExamplesBar";
import { useIdMeta } from "../lib/useIdMeta";
import { loadStr, saveStr } from "../lib/storage";
import { parsePairs, shuffle } from "../lib/util";
import { PAIRS_EXAMPLES } from "../lib/examples";
import { A4, drawHeader, drawFooter, newDoc } from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, RefreshCw, Shuffle } from "lucide-react";

export default function Matching() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [text, setText] = useState<string>(() => loadStr("match-text", ""));
  const [pairs, setPairs] = useState<{ left: string; right: string }[]>([]);
  const [right, setRight] = useState<string[]>([]);

  useEffect(() => {
    saveStr("match-text", text);
  }, [text]);

  const generate = () => {
    const p = parsePairs(text);
    setPairs(p);
    setRight(shuffle(p.map((x) => x.right)));
  };

  const reshuffle = () => setRight(shuffle(pairs.map((x) => x.right)));

  const exportPdf = () => {
    if (pairs.length === 0) return;
    const doc = newDoc();
    let y = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Associação", A4.margin, y);
    y += 8;
    const colW = (A4.w - 2 * A4.margin - 20) / 2;
    doc.setFontSize(11);
    doc.text("Coluna A", A4.margin, y);
    doc.text("Coluna B", A4.margin + colW + 20, y);
    y += 6;
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let i = 0; i < pairs.length; i++) {
      if (y > A4.h - A4.margin - 10) {
        doc.addPage();
        y = A4.margin + 4;
      }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`${i + 1}. ${pairs[i].left}`, A4.margin, y);
      doc.text(
        `${letters[i] || i + 1}. ${right[i] ?? ""}`,
        A4.margin + colW + 20,
        y
      );
      y += 7;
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
    for (let i = 0; i < pairs.length; i++) {
      if (y2 > A4.h - A4.margin - 10) {
        doc.addPage();
        y2 = A4.margin + 4;
      }
      doc.text(
        `${i + 1}. ${pairs[i].left}  ->  ${pairs[i].right}`,
        A4.margin,
        y2
      );
      y2 += 7;
    }
    drawFooter(doc, 2, 2);
    doc.save("associacao.pdf");
    askFeedback();
  };

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Associação</h1>
        <p className="text-sm text-muted">
          Relacione a coluna A com a B. Formato:{" "}
          <code>item;correspondente</code>.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4">
        <label className="text-sm font-semibold text-ink">Pares</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          className="mt-2 w-full rounded-lg border border-line bg-surface2 p-3 text-sm text-ink outline-none focus:border-primary"
          placeholder={"Cachorro;Late\nGato;Mia\nVaca;Muge"}
        />
        <div className="mt-2">
          <ExamplesBar examples={PAIRS_EXAMPLES} onPick={setText} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={generate}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <RefreshCw size={16} /> Gerar associação
          </button>
          <button
            onClick={reshuffle}
            disabled={pairs.length === 0}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-50"
          >
            <Shuffle size={16} /> Embaralhar B
          </button>
          <button
            onClick={exportPdf}
            disabled={pairs.length === 0}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-50"
          >
            <FileDown size={16} /> Baixar PDF
          </button>
        </div>
      </section>

      {pairs.length > 0 && (
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-3">
            <h3 className="text-sm font-bold text-ink">Coluna A</h3>
            <ol className="mt-1 space-y-1 text-sm text-ink">
              {pairs.map((p, i) => (
                <li key={i}>
                  <span className="font-semibold">{i + 1}.</span> {p.left}
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3">
            <h3 className="text-sm font-bold text-ink">Coluna B</h3>
            <ol className="mt-1 space-y-1 text-sm text-ink">
              {right.map((r, i) => (
                <li key={i}>
                  <span className="font-semibold">
                    {letters[i] || i + 1}.
                  </span>{" "}
                  {r}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}
