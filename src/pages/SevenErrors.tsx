import { useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import { useIdMeta } from "../lib/useIdMeta";
import { A4, drawHeader, drawFooter, newDoc } from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, Eye } from "lucide-react";

type Obj = {
  id: number;
  type: string;
  x: number;
  y: number;
  color: string;
  scale: number;
  visible: boolean;
};

const TYPES = ["sun", "house", "tree", "cloud", "flower", "star", "bird", "balloon", "car", "boat"];
const COLORS = ["#e11d48", "#2563eb", "#16a34a", "#d97706", "#7c3aed", "#0891b2", "#db2777", "#ca8a04"];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawObject(o: Obj): string {
  if (!o.visible) return "";
  const t = `translate(${o.x} ${o.y}) scale(${o.scale.toFixed(2)})`;
  const c = o.color;
  const g = `<g transform="${t}" stroke="#222" stroke-width="1.5" fill="${c}">`;
  switch (o.type) {
    case "sun":
      return `${g}<circle r="12"/><g stroke="${c}" stroke-width="2"><line x1="-18" y1="0" x2="-14" y2="0"/><line x1="14" y1="0" x2="18" y2="0"/><line x1="0" y1="-18" x2="0" y2="-14"/><line x1="0" y1="14" x2="0" y2="18"/></g></g>`;
    case "house":
      return `${g}<rect x="-14" y="-6" width="28" height="22" fill="#fff"/><polygon points="0,-22 -18,-6 18,-6" fill="${c}"/><rect x="-5" y="4" width="10" height="12" fill="#fff"/></g>`;
    case "tree":
      return `${g}<rect x="-3" y="0" width="6" height="18" fill="#7c4a1e"/><circle cx="0" cy="-6" r="14" fill="${c}"/></g>`;
    case "cloud":
      return `${g}<circle cx="-8" cy="0" r="9" fill="#fff"/><circle cx="6" cy="0" r="11" fill="#fff"/><circle cx="0" cy="-6" r="9" fill="#fff"/></g>`;
    case "flower":
      return `${g}<circle cx="0" cy="-10" r="5"/><circle cx="10" cy="0" r="5"/><circle cx="0" cy="10" r="5"/><circle cx="-10" cy="0" r="5"/><circle cx="0" cy="0" r="5" fill="#fde047"/></g>`;
    case "star":
      return `${g}<polygon points="0,-14 4,-4 15,-4 6,3 9,14 0,7 -9,14 -6,3 -15,-4 -4,-4"/></g>`;
    case "bird":
      return `${g}<path d="M-10 0 Q -5 -8 0 0 Q 5 -8 10 0" fill="none" stroke="${c}" stroke-width="2"/></g>`;
    case "balloon":
      return `${g}<ellipse cx="0" cy="-6" rx="11" ry="14"/><line x1="0" y1="8" x2="0" y2="20" stroke="#222" stroke-width="1"/></g>`;
    case "car":
      return `${g}<rect x="-16" y="-6" width="32" height="12" rx="3" fill="${c}"/><circle cx="-9" cy="8" r="4" fill="#222"/><circle cx="9" cy="8" r="4" fill="#222"/></g>`;
    default:
      return `${g}<path d="M-14 4 L 14 4 L 8 -8 L -8 -8 Z" fill="${c}"/><line x1="0" y1="-8" x2="0" y2="-20" stroke="#222" stroke-width="1.5"/></g>`;
  }
}

function makeScene(model: number) {
  const rand = rng(model * 7919 + 13);
  const objects: Obj[] = [];
  for (let i = 0; i < 16; i++) {
    objects.push({
      id: i,
      type: TYPES[Math.floor(rand() * TYPES.length)],
      x: 14 + rand() * 172,
      y: 14 + rand() * 116,
      color: COLORS[Math.floor(rand() * COLORS.length)],
      scale: 0.7 + rand() * 0.7,
      visible: true,
    });
  }
  const variant = objects.map((o) => ({ ...o }));
  const changes: string[] = [];
  const idxs = new Set<number>();
  while (idxs.size < 7) idxs.add(Math.floor(rand() * objects.length));
  const kinds = ["cor", "sumiu", "cresceu", "encolheu", "moveu"];
  Array.from(idxs).forEach((idx, k) => {
    const kind = kinds[k % kinds.length];
    const o = variant[idx];
    if (kind === "cor") {
      let nc = COLORS[Math.floor(rand() * COLORS.length)];
      while (nc === o.color) nc = COLORS[Math.floor(rand() * COLORS.length)];
      o.color = nc;
      changes.push(`${k + 1}. A ${o.type} mudou de cor.`);
    } else if (kind === "sumiu") {
      o.visible = false;
      changes.push(`${k + 1}. A ${o.type} sumiu.`);
    } else if (kind === "cresceu") {
      o.scale = Math.min(1.8, o.scale + 0.5);
      changes.push(`${k + 1}. A ${o.type} cresceu.`);
    } else if (kind === "encolheu") {
      o.scale = Math.max(0.4, o.scale - 0.4);
      changes.push(`${k + 1}. A ${o.type} encolheu.`);
    } else {
      o.x += rand() > 0.5 ? 18 : -18;
      o.y += rand() > 0.5 ? 14 : -14;
      changes.push(`${k + 1}. A ${o.type} se moveu.`);
    }
  });
  return { base: objects, variant, changes };
}

function sceneSVG(objects: Obj[]): string {
  const body = objects.map(drawObject).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150" width="200" height="150"><rect width="200" height="150" fill="#fff"/>${body}</svg>`;
}

export default function SevenErrors() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [model, setModel] = useState(1);
  const [show, setShow] = useState(false);
  const scene = makeScene(model);
  const baseSvg = sceneSVG(scene.base);
  const varSvg = sceneSVG(scene.variant);

  const exportPdf = () => {
    const doc = newDoc();
    let y = drawHeader(doc, idMeta);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Jogo dos 7 erros", A4.margin, y);
    y += 6;
    const w = (A4.w - 2 * A4.margin - 8) / 2;
    const h = (w * 150) / 200;
    // embed SVG via PNG conversion
    const render = (svg: string, x: number, yy: number, cb: () => void) => {
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 800;
        canvas.height = 600;
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, 800, 600);
        ctx.drawImage(img, 0, 0, 800, 600);
        URL.revokeObjectURL(url);
        canvas.toBlob((b) => {
          if (!b) return;
          const png = URL.createObjectURL(b);
          doc.addImage(png, "PNG", x, yy, w, h);
          URL.revokeObjectURL(png);
          cb();
        }, "image/png");
      };
      img.src = url;
    };
    render(baseSvg, A4.margin, y, () => {
      render(varSvg, A4.margin + w + 8, y, () => {
        let ry = y + h + 8;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        for (let i = 1; i <= 7; i++) {
          doc.text(`${i}. ____________________________________`, A4.margin, ry);
          ry += 8;
        }
        drawFooter(doc, 1, 2);
        doc.addPage();
        let y2 = drawHeader(doc, idMeta);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text("Respostas (professor)", A4.margin, y2);
        y2 += 7;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        scene.changes.forEach((c) => {
          if (y2 > A4.h - A4.margin - 10) {
            doc.addPage();
            y2 = A4.margin + 4;
          }
          doc.text(c, A4.margin, y2);
          y2 += 7;
        });
        drawFooter(doc, 2, 2);
        doc.save("jogo-dos-7-erros.pdf");
        askFeedback();
      });
    });
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Jogo dos 7 erros</h1>
        <p className="text-sm text-muted">
          Duas imagens quase iguais. Encontre as 7 diferenças.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4">
        <label className="text-sm font-semibold text-ink">Modelo</label>
        <select
          value={model}
          onChange={(e) => setModel(Number(e.target.value))}
          className="mt-2 w-full rounded-lg border border-line bg-surface2 p-2 text-sm text-ink outline-none focus:border-primary sm:w-64"
        >
          {Array.from({ length: 10 }, (_, i) => (
            <option key={i + 1} value={i + 1}>
              Modelo {i + 1}
            </option>
          ))}
        </select>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={exportPdf}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <FileDown size={16} /> Baixar PDF
          </button>
          <button
            onClick={() => setShow((s) => !s)}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2"
          >
            <Eye size={16} /> {show ? "Ocultar" : "Mostrar"} respostas
          </button>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-2">
          <p className="mb-1 text-center text-xs font-semibold text-muted">Imagem A</p>
          <div className="aspect-[4/3] w-full" dangerouslySetInnerHTML={{ __html: baseSvg }} />
        </div>
        <div className="rounded-2xl border border-line bg-surface p-2">
          <p className="mb-1 text-center text-xs font-semibold text-muted">Imagem B</p>
          <div className="aspect-[4/3] w-full" dangerouslySetInnerHTML={{ __html: varSvg }} />
        </div>
      </section>

      {show && (
        <section className="rounded-2xl border border-line bg-surface2 p-3">
          <h3 className="text-sm font-bold text-ink">Respostas (professor)</h3>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-ink">
            {scene.changes.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
