import { CWEntry } from "./crossword";

function cleanToken(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^A-Za-zÀ-ÿ]/g, "")
    .toUpperCase();
}

// Extract a word list (for word search / bingo / memory / quiz / scrambled).
export function extractWords(text: string, max = 60): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const tokens = text
    .split(/[\s,.;:\n()\-]+/)
    .map(cleanToken)
    .filter((w) => w.length >= 2);
  for (const w of tokens) {
    if (!seen.has(w)) {
      seen.add(w);
      out.push(w);
    }
    if (out.length >= max) break;
  }
  return out;
}

// Extract PALAVRA: dica entries (for crossword) from pasted AI output.
export function extractEntries(text: string, max = 30): CWEntry[] {
  const out: CWEntry[] = [];
  const seen = new Set<string>();
  for (const line of text.split(/\n+/)) {
    const t = line.trim();
    if (!t) continue;
    const m = t.match(/^([A-Za-zÀ-ÿ][\wÀ-ÿ\- ]*?)\s*[:\-]\s*(.+)$/);
    if (m) {
      const word = cleanToken(m[1]);
      const clue = m[2].trim();
      if (word.length >= 2 && !seen.has(word)) {
        seen.add(word);
        out.push({ word, clue });
      }
    } else {
      const word = cleanToken(t);
      if (word.length >= 2 && !seen.has(word)) {
        seen.add(word);
        out.push({ word, clue: "" });
      }
    }
    if (out.length >= max) break;
  }
  return out;
}

// Suggest key concepts from free text (naive heuristic for the teacher).
export function suggestConcepts(text: string, max = 20): string[] {
  const stop = new Set(
    "de da do das dos em no na nos nas um uma uns umas e ou para por com sem que se ao aos as os à às pelo pela pelos pelas num numa nenhum nenhuma seu sua seus suas meu minha nosso nossa este esta esse essa aquele aquela isto isso aquilo quando onde quem como porque qual quais não já mais menos muito pouco entre sobre após antes durante ser estar ter ir vir fazer feito dizer ver ouvir saber poder dever querer primeiro segunda tambem onde".split(
      " "
    )
  );
  const counts = new Map<string, number>();
  for (const raw of text.split(/[^A-Za-zÀ-ÿ]+/)) {
    const w = raw.toLowerCase();
    if (w.length < 4 || stop.has(w)) continue;
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1));
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Falha ao carregar biblioteca"));
    document.body.appendChild(s);
  });
}

export async function readFileText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".txt")) {
    return await file.text();
  }
  if (name.endsWith(".pdf")) {
    await loadScript(
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
    );
    // @ts-ignore
    const pdfjs: any = (window as any).pdfjsLib;
    if (!pdfjs) throw new Error("pdf.js indisponível");
    pdfjs.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const buf = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: buf }).promise;
    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((it: any) => it.str).join(" ") + "\n";
    }
    return text;
  }
  if (name.endsWith(".docx")) {
    await loadScript(
      "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js"
    );
    // @ts-ignore
    const mammoth: any = (window as any).mammoth;
    if (!mammoth) throw new Error("mammoth indisponível");
    const buf = await file.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer: buf });
    return res.value as string;
  }
  throw new Error("Formato não suportado (.txt, .pdf, .docx)");
}
