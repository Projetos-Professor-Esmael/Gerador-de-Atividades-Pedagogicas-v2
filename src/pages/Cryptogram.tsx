import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import ExamplesBar from "../components/ExamplesBar";
import { useIdMeta } from "../lib/useIdMeta";
import { loadStr, saveStr } from "../lib/storage";
import { shuffle } from "../lib/util";
import { CRYPTO_EXAMPLES } from "../lib/examples";
import { A4, drawHeader, drawFooter, newDoc } from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, RefreshCw, Eye } from "lucide-react";

const SYMBOLS = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖";
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function buildCipher(text: string) {
  const clean = text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toUpperCase();
  const symbols = shuffle(SYMBOLS.split(""));
  const map: Record<string, string> = {};
  for (let i = 0; i < ALPHA.length; i++) map[ALPHA[i]] = symbols[i];
  const lines = clean.split("\n").map((line) =>
    line
      .split("")
      .map((ch) => (ch >= "A" && ch <= "Z" ? map[ch] : ch))
      .join("")
  );
  return { lines, map };
}

export default function Cryptogram() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [text, setText] = useState<string>(() => loadStr("crypto-text", ""));
  const [lines, setLines] = useState<string[]>([]);
  const [map, setMap] = useState<Record<string, string>>({});
  const [show, setShow] = useState(false);

  useEffect(() => {
    saveStr("crypto-text", text);
  }, [text]);

  const generate = () => {
    const { lines: l, map: m } = buildCipher(text);
    setLines(l);
    setMap(m);
    setShow(false);
  };

  const exportPdf = () => {
    if (lines.length === 0) return;
    const doc = newDoc();
    let y = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Criptograma", A4.margin, y);
    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(13);
    for (const line of lines) {
      if (y > A4.h - A4.margin - 40) {
        doc.addPage();
        y = A4.margin + 4;
      }
      doc.text(line, A4.margin, y);
      y += 9;
    }
    y += 4;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Chave", A4.margin, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const entries = ALPHA.split("").map((ch) => `${map[ch]}=${ch}`);
    const perRow = 9;
    for (let i = 0; i < entries.length; i += perRow) {
      doc.text(entries.slice(i, i + perRow).join("  "), A4.margin, y);
      y += 6;
    }
    drawFooter(doc, 1, 2);
    doc.addPage();
    let y2 = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Resposta", A4.margin, y2);
    y2 += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    for (const line of text.split("\n")) {
      if (y2 > A4.h - A4.margin - 10) {
        doc.addPage();
        y2 = A4.margin + 4;
      }
      doc.text(line, A4.margin, y2);
      y2 += 7;
    }
    drawFooter(doc, 2, 2);
    doc.save("criptograma.pdf");
    askFeedback();
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Criptograma</h1>
        <p className="text-sm text-muted">
          Cada letra vira um símbolo. Use a chave para decifrar a mensagem.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4">
        <label className="text-sm font-semibold text-ink">
          Frase(s) para codificar
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          className="mt-2 w-full rounded-lg border border-line bg-surface2 p-3 text-sm text-ink outline-none focus:border-primary"
          placeholder="O estudo é a chave do futuro."
        />
        <div className="mt-2">
          <ExamplesBar examples={CRYPTO_EXAMPLES} onPick={setText} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={generate}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <RefreshCw size={16} /> Gerar criptograma
          </button>
          <button
            onClick={() => setShow((s) => !s)}
            disabled={lines.length === 0}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-50"
          >
            <Eye size={16} /> {show ? "Ocultar" : "Mostrar"} resposta
          </button>
          <button
            onClick={exportPdf}
            disabled={lines.length === 0}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-50"
          >
            <FileDown size={16} /> Baixar PDF
          </button>
        </div>
      </section>

      {lines.length > 0 && (
        <section className="space-y-3">
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="break-words text-2xl tracking-[0.15em] text-ink">
              {lines.map((l, i) => (
                <span key={i} className="block">
                  {l}
                </span>
              ))}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3">
            <h3 className="text-sm font-bold text-ink">Chave</h3>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink">
              {ALPHA.split("").map((ch) => (
                <span key={ch} className="font-mono">
                  {map[ch]}={ch}
                </span>
              ))}
            </p>
          </div>
          {show && (
            <div className="rounded-xl border border-line bg-surface2 p-3 text-sm text-ink">
              <span className="font-semibold">Resposta: </span>
              {text}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
