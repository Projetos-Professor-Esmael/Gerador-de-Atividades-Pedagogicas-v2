import { useState } from "react";
import { jsPDF } from "jspdf";
import IdFields from "../components/IdFields";
import { useIdMeta } from "../lib/useIdMeta";
import { downloadBlob, A4 } from "../lib/pdf";
import { askFeedback } from "../lib/feedback";
import { FileDown, ImageIcon } from "lucide-react";

const THEMES = [
  { id: "mandala", label: "Mandala" },
  { id: "flor", label: "Flor" },
  { id: "estrela", label: "Estrela" },
  { id: "coracao", label: "Coração" },
  { id: "notas", label: "Notas musicais" },
  { id: "microfone", label: "Microfone" },
];

function petalRing(
  cx: number,
  cy: number,
  r: number,
  count: number,
  rw: number,
  rh: number,
  rot = 0
): string {
  let s = "";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + rot;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rw}" ry="${rh}" transform="rotate(${(
      (a * 180) / Math.PI
    ).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return s;
}

function starPoints(cx: number, cy: number, R: number, r: number, n = 5): string {
  let pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 === 0 ? R : r;
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return pts.join(" ");
}

function buildSVG(id: string): string {
  const g = '<g stroke="#222" stroke-width="2" fill="none">';
  let body = "";
  if (id === "mandala") {
    body = `${g}
      <circle cx="100" cy="100" r="92"/>
      <circle cx="100" cy="100" r="72"/>
      <circle cx="100" cy="100" r="52"/>
      <circle cx="100" cy="100" r="32"/>
      ${petalRing(100, 100, 82, 12, 10, 18)}
      ${petalRing(100, 100, 62, 8, 8, 14)}
      ${petalRing(100, 100, 42, 6, 7, 12)}
    </g>`;
  } else if (id === "flor") {
    body = `${g}
      <circle cx="100" cy="80" r="14"/>
      ${petalRing(100, 80, 30, 6, 14, 22)}
      <path d="M100 94 L100 170"/>
      <path d="M100 130 q -30 -10 -42 12 q 32 4 42 -12"/>
      <path d="M100 148 q 30 -10 42 12 q -32 4 -42 -12"/>
    </g>`;
  } else if (id === "estrela") {
    body = `${g}
      <polygon points="${starPoints(100, 100, 78, 32)}"/>
      <polygon points="${starPoints(45, 40, 20, 8)}"/>
      <polygon points="${starPoints(160, 50, 20, 8)}"/>
      <polygon points="${starPoints(150, 160, 22, 9)}"/>
    </g>`;
  } else if (id === "coracao") {
    body = `${g}
      <path d="M100 60 C 70 28, 28 52, 50 92 C 66 118, 100 142, 100 142 C 100 142, 134 118, 150 92 C 172 52, 130 28, 100 60 Z"/>
      <path d="M55 45 C 42 32, 26 44, 36 60 C 43 71, 55 80, 55 80 C 55 80, 67 71, 74 60 C 84 44, 68 32, 55 45 Z"/>
      <path d="M150 150 C 138 138, 124 150, 133 164 C 140 174, 150 182, 150 182 C 150 182, 161 174, 168 164 C 177 150, 162 138, 150 150 Z"/>
    </g>`;
  } else if (id === "notas") {
    body = `${g}
      <line x1="30" y1="60" x2="175" y2="60"/>
      <line x1="30" y1="75" x2="175" y2="75"/>
      <line x1="30" y1="90" x2="175" y2="90"/>
      <line x1="30" y1="105" x2="175" y2="105"/>
      <line x1="30" y1="120" x2="175" y2="120"/>
      <ellipse cx="60" cy="105" rx="9" ry="7"/>
      <line x1="69" y1="105" x2="69" y2="60"/>
      <ellipse cx="105" cy="120" rx="9" ry="7"/>
      <line x1="114" y1="120" x2="114" y2="70"/>
      <ellipse cx="150" cy="90" rx="9" ry="7"/>
      <line x1="159" y1="90" x2="159" y2="50"/>
    </g>`;
  } else {
    // microfone
    body = `${g}
      <rect x="78" y="28" width="44" height="74" rx="22"/>
      <line x1="88" y1="42" x2="112" y2="42"/>
      <line x1="88" y1="54" x2="112" y2="54"/>
      <line x1="88" y1="66" x2="112" y2="66"/>
      <line x1="88" y1="78" x2="112" y2="78"/>
      <line x1="100" y1="102" x2="100" y2="158"/>
      <path d="M70 162 L130 162"/>
      <path d="M84 162 q 16 -22 32 0"/>
    </g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><rect width="200" height="200" fill="#ffffff"/>${body}</svg>`;
}

function svgToPng(svg: string, size = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => {
        if (b) resolve(URL.createObjectURL(b));
        else reject(new Error("Falha ao gerar PNG"));
      }, "image/png");
    };
    img.onerror = () => reject(new Error("Falha ao carregar SVG"));
    img.src = url;
  });
}

export default function Coloring() {
  const [idMeta, setIdMeta] = useIdMeta();
  const [theme, setTheme] = useState("mandala");
  const svg = buildSVG(theme);

  const exportPng = async () => {
    const url = await svgToPng(svg);
    const a = document.createElement("a");
    a.href = url;
    a.download = `desenho-${theme}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    askFeedback();
  };

  const exportPdf = async () => {
    const pngUrl = await svgToPng(svg, 1400);
    const img = new Image();
    img.onload = () => {
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const size = A4.w - 2 * A4.margin;
      doc.addImage(pngUrl, "PNG", A4.margin, A4.margin + 6, size, size);
      doc.setFontSize(8);
      doc.setTextColor(120);
      doc.text(
        "Gerado em gerador-de-atividades • sem cadastro • funciona offline",
        A4.margin,
        A4.h - A4.margin + 4
      );
      doc.save(`desenho-${theme}.pdf`);
      askFeedback();
    };
    img.src = pngUrl;
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">Desenhos para colorir</h1>
        <p className="text-sm text-muted">
          Arte vetorial em preto e branco. Exporte em PDF ou PNG.
        </p>
      </header>

      <IdFields value={idMeta} onChange={setIdMeta} />

      <section className="rounded-2xl border border-line bg-surface p-4">
        <label className="text-sm font-semibold text-ink">Tema</label>
        <select
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          className="mt-2 w-full rounded-lg border border-line bg-surface2 p-2 text-sm text-ink outline-none focus:border-primary sm:w-64"
        >
          {THEMES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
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
            onClick={exportPng}
            className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface2"
          >
            <ImageIcon size={16} /> Baixar PNG
          </button>
        </div>
      </section>

      <section className="flex justify-center rounded-2xl border border-line bg-surface p-6">
        <div
          className="aspect-square w-full max-w-md"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </section>
    </div>
  );
}
