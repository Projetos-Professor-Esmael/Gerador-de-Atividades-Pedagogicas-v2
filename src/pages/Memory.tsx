import { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import ExamplesBar from "../components/ExamplesBar";
import { useIdMeta } from "../lib/useIdMeta";
import { loadStr, saveStr } from "../lib/storage";
import { normalizeWords } from "../lib/wordsearch";
import { shuffle } from "../lib/util";
import { MEMORY_EXAMPLES } from "../lib/examples";
import { A4, drawHeader, drawFooter, newDoc } from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, RefreshCw, Play } from "lucide-react";

interface Card {
  id: number;
  word: string;
  flipped: boolean;
  matched: boolean;
}

function buildCards(words: string[]): Card[] {
  const cards: Card[] = [];
  let id = 0;
  for (const w of words) {
    cards.push({ id: id++, word: w, flipped: false, matched: false });
    cards.push({ id: id++, word: w, flipped: false, matched: false });
  }
  return shuffle(cards);
}

export default function Memory() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [text, setText] = useState<string>(() => loadStr("mem-text", ""));
  const [cards, setCards] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [lock, setLock] = useState(false);

  useEffect(() => {
    saveStr("mem-text", text);
  }, [text]);

  const words = useMemo(() => normalizeWords(text, 30), [text]);

  const start = () => {
    setCards(buildCards(words.length ? words : ["SOL", "LUA", "MAR", "FLOR"]));
    setFlipped([]);
    setLock(false);
  };

  const flip = (idx: number) => {
    if (lock) return;
    const card = cards[idx];
    if (card.flipped || card.matched) return;
    if (flipped.length === 2) return;
    const next = [...flipped, idx];
    setFlipped(next);
    const updated = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    setCards(updated);
    if (next.length === 2) {
      setLock(true);
      const [a, b] = next;
      if (updated[a].word === updated[b].word) {
        setTimeout(() => {
          setCards((cs) =>
            cs.map((c, i) =>
              i === a || i === b ? { ...c, matched: true } : c
            )
          );
          setFlipped([]);
          setLock(false);
        }, 500);
      } else {
        setTimeout(() => {
          setCards((cs) =>
            cs.map((c, i) =>
              i === a || i === b ? { ...c, flipped: false } : c
            )
          );
          setFlipped([]);
          setLock(false);
        }, 900);
      }
    }
  };

  const exportPdf = () => {
    const deck = words.length ? words : ["SOL", "LUNA", "MAR", "FLOR"];
    const doc = newDoc();
    let y = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Jogo da memória", A4.margin, y);
    y += 8;
    const printDeck = shuffle([...deck, ...deck]);
    const cols = 4;
    const cellW = (A4.w - 2 * A4.margin) / cols;
    const cellH = 18;
    doc.setFontSize(11);
    printDeck.forEach((w, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = A4.margin + col * cellW;
      const cy = y + row * (cellH + 4);
      if (cy > A4.h - A4.margin - 20) return;
      doc.setDrawColor(0);
      doc.rect(x, cy, cellW - 3, cellH);
      doc.text(w, x + (cellW - 3) / 2, cy + cellH / 2, {
        align: "center",
        baseline: "middle",
      });
    });
    drawFooter(doc, 1, 1);
    doc.save("jogo-da-memoria.pdf");
    askFeedback();
  };

  const won = cards.length > 0 && cards.every((c) => c.matched);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Memória</h1>
        <p className="text-sm text-muted">
          Encontre os pares iguais. Cada palavra aparece duas vezes.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4">
        <label className="text-sm font-semibold text-ink">Palavras</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          className="mt-2 w-full rounded-lg border border-line bg-surface2 p-3 text-sm text-ink outline-none focus:border-primary"
          placeholder="SOL LUA MAR FLOR PEIXE ÁRVORE"
        />
        <div className="mt-2">
          <ExamplesBar examples={MEMORY_EXAMPLES} onPick={setText} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={start}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <Play size={16} /> Jogar / Embaralhar
          </button>
          <button
            onClick={exportPdf}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2"
          >
            <FileDown size={16} /> Baixar PDF
          </button>
        </div>
      </section>

      {cards.length > 0 && (
        <section>
          {won && (
            <p className="mb-2 rounded-lg bg-success/15 p-2 text-center text-sm font-semibold text-success">
              Parabéns! Você encontrou todos os pares.
            </p>
          )}
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))" }}
          >
            {cards.map((c, i) => (
              <button
                key={c.id}
                onClick={() => flip(i)}
                className={`flex aspect-[4/3] items-center justify-center rounded-xl border text-center text-sm font-semibold transition ${
                  c.flipped || c.matched
                    ? "border-primary bg-surface2 text-ink"
                    : "border-line bg-primary text-onprimary"
                }`}
              >
                {c.flipped || c.matched ? c.word : "?"}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
