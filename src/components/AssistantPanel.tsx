import { useState } from "react";
import {
  extractWords,
  extractEntries,
  suggestConcepts,
  readFileText,
} from "../lib/assistant";
import { FileText, Sparkles } from "lucide-react";

export default function AssistantPanel({
  format,
  onResult,
}: {
  format: "words" | "entries";
  onResult: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [concepts, setConcepts] = useState<string[]>([]);

  const extract = () => {
    if (format === "entries") {
      const entries = extractEntries(text);
      onResult(
        entries.map((e) => (e.clue ? `${e.word}: ${e.clue}` : e.word)).join("\n")
      );
      setMsg(`${entries.length} entradas extraídas. Revise e ajuste.`);
    } else {
      const words = extractWords(text);
      onResult(words.join(" "));
      setMsg(`${words.length} palavras extraídas.`);
    }
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setMsg("Lendo arquivo...");
    try {
      const t = await readFileText(file);
      setText(t);
      setConcepts(suggestConcepts(t));
      setMsg("Texto extraído. Clique em “Extrair lista”.");
    } catch (e: unknown) {
      const m = e instanceof Error ? e.message : String(e);
      setMsg(
        `Erro: ${m} (TXT funciona offline; PDF/DOCX precisam de internet).`
      );
    } finally {
      setBusy(false);
    }
  };

  const addConcept = (c: string) =>
    setText((t) => (t ? t + "\n" + c : c));

  return (
    <details className="rounded-xl border border-line bg-surface2 p-3">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
        <Sparkles size={16} className="text-accent" /> Assistente pedagógico
        (opcional)
      </summary>
      <p className="mt-2 text-xs text-muted">
        Cole uma instrução de IA ou um texto. O app extrai conceitos no
        navegador (sem envio a servidores). Para cruzadinha use o formato{" "}
        <code className="rounded bg-surface px-1">PALAVRA: dica</code>.
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        className="mt-2 w-full rounded-lg border border-line bg-surface p-2 text-sm text-ink outline-none focus:border-primary"
        placeholder="Cole aqui a resposta da IA ou seu texto..."
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          onClick={extract}
          disabled={!text.trim()}
          className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-onprimary disabled:opacity-50"
        >
          Extrair lista
        </button>
        <label className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink hover:bg-surface2">
          <FileText size={14} className="mr-1 inline" /> Ler arquivo
          (TXT/PDF/DOCX)
          <input
            type="file"
            accept=".txt,.pdf,.docx"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </label>
        {busy && <span className="text-xs text-muted">Processando…</span>}
      </div>
      {msg && <p className="mt-2 text-xs text-muted">{msg}</p>}
      {concepts.length > 0 && (
        <div className="mt-2">
          <p className="text-xs font-medium text-ink">
            Conceitos sugeridos (clique para adicionar):
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {concepts.map((c, i) => (
              <button
                key={i}
                onClick={() => addConcept(c)}
                className="rounded-full border border-line bg-surface px-2 py-0.5 text-xs text-primary"
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
    </details>
  );
}
