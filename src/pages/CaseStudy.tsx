import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import { useIdMeta } from "../lib/useIdMeta";
import { loadJSON, saveJSON } from "../lib/storage";
import { CASE_STUDY_EXAMPLES } from "../lib/examples";
import { A4, drawHeader, drawFooter, drawFlow, newDoc } from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, RefreshCw } from "lucide-react";

interface CaseData {
  situation: string;
  question: string;
  answer: string;
}

const EMPTY: CaseData = { situation: "", question: "", answer: "" };

export default function CaseStudy() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [data, setData] = useState<CaseData>(() =>
    loadJSON<CaseData>("case", EMPTY)
  );

  useEffect(() => {
    saveJSON("case", data);
  }, [data]);

  const set = (k: keyof CaseData, v: string) =>
    setData((d) => ({ ...d, [k]: v }));

  const useExample = () => {
    setData({ situation: CASE_STUDY_EXAMPLES[0], question: "Como o professor pode intervir de forma eficaz?", answer: "" });
  };

  const exportPdf = () => {
    const doc = newDoc();
    let y = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Estudo de caso", A4.margin, y);
    y += 8;
    if (data.situation) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Situação-problema", A4.margin, y);
      y = drawFlow(doc, data.situation, A4.margin, y + 5, A4.w - 2 * A4.margin, 5, 10);
    }
    if (data.question) {
      y += 4;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Questão norteadora", A4.margin, y);
      y = drawFlow(doc, data.question, A4.margin, y + 5, A4.w - 2 * A4.margin, 5, 10);
    }
    if (data.answer) {
      y += 4;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("Resposta discursiva", A4.margin, y);
      y = drawFlow(doc, data.answer, A4.margin, y + 5, A4.w - 2 * A4.margin, 5, 10);
    }
    drawFooter(doc, 1, 1);
    doc.save("estudo-de-caso.pdf");
    askFeedback();
  };

  const field =
    "w-full rounded-lg border border-line bg-surface2 p-3 text-sm text-ink outline-none focus:border-primary";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Estudo de caso</h1>
        <p className="text-sm text-muted">
          Situação-problema, questão norteadora e resposta discursiva em PDF A4.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4 space-y-3">
        <label className="text-sm font-semibold text-ink">Situação-problema</label>
        <textarea
          value={data.situation}
          onChange={(e) => set("situation", e.target.value)}
          rows={5}
          className={field}
          placeholder="Descreva o contexto e o problema..."
        />
        <label className="text-sm font-semibold text-ink">Questão norteadora</label>
        <textarea
          value={data.question}
          onChange={(e) => set("question", e.target.value)}
          rows={2}
          className={field}
          placeholder="Qual decisão deve ser tomada?"
        />
        <label className="text-sm font-semibold text-ink">
          Resposta discursiva (opcional)
        </label>
        <textarea
          value={data.answer}
          onChange={(e) => set("answer", e.target.value)}
          rows={4}
          className={field}
          placeholder="Espaço para o aluno responder..."
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={useExample}
            className="rounded-lg border border-line bg-surface2 px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface"
          >
            Usar exemplo
          </button>
          <button
            onClick={exportPdf}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <FileDown size={16} /> Baixar PDF
          </button>
        </div>
      </section>

      {(data.situation || data.question || data.answer) && (
        <section className="space-y-3 rounded-2xl border border-line bg-surface p-4">
          {data.situation && (
            <div>
              <h3 className="text-sm font-bold text-ink">Situação-problema</h3>
              <p className="mt-1 whitespace-pre-wrap text-sm text-ink">
                {data.situation}
              </p>
            </div>
          )}
          {data.question && (
            <div>
              <h3 className="text-sm font-bold text-ink">Questão norteadora</h3>
              <p className="mt-1 text-sm text-ink">{data.question}</p>
            </div>
          )}
          {data.answer && (
            <div>
              <h3 className="text-sm font-bold text-ink">Resposta discursiva</h3>
              <p className="mt-1 whitespace-pre-wrap text-sm text-ink">
                {data.answer}
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
