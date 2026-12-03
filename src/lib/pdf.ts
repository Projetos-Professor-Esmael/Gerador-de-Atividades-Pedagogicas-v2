import { jsPDF } from "jspdf";

export const A4 = { w: 210, h: 297, margin: 15 };
export const SITE_NAME = "Gerador de Atividades Pedagógicas";
export const FOOTER =
  "Gerado em gerador-de-atividades • sem cadastro • funciona offline";

export interface IdMeta {
  institution: string;
  professor: string;
  tema: string;
}

export function newDoc(): jsPDF {
  return new jsPDF({ unit: "mm", format: "a4", putOnlyUsedFonts: true });
}

export function drawHeader(doc: jsPDF, meta: IdMeta): number {
  const { margin } = A4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(20);
  doc.text(SITE_NAME, margin, margin + 2);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(90);
  const sub = [meta.institution, meta.professor, meta.tema]
    .filter(Boolean)
    .join("   •   ");
  if (sub) doc.text(sub, margin, margin + 7);
  doc.setTextColor(0);
  doc.setLineWidth(0.3);
  doc.line(margin, margin + 10, A4.w - margin, margin + 10);
  return margin + 14;
}

export function drawFooter(doc: jsPDF, page = 1, total = 1): void {
  const { margin } = A4;
  doc.setLineWidth(0.3);
  doc.line(margin, A4.h - margin, A4.w - margin, A4.h - margin);
  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text(FOOTER, margin, A4.h - margin + 4);
  if (total > 1)
    doc.text(`${page}/${total}`, A4.w - margin, A4.h - margin + 4, {
      align: "right",
    });
  doc.setTextColor(0);
}

export function wrapText(doc: jsPDF, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    if (para === "") {
      lines.push("");
      continue;
    }
    const parts = doc.splitTextToSize(para, maxWidth);
    for (const p of parts) lines.push(p);
  }
  return lines;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// Draw flowing, paginated body text. Returns the y position after drawing.
export function drawFlow(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH = 5,
  fontSize = 10
): number {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(fontSize);
  const lines = wrapText(doc, text, maxW);
  for (const line of lines) {
    if (y > A4.h - A4.margin) {
      doc.addPage();
      y = A4.margin + 4;
    }
    doc.text(line, x, y);
    y += lineH;
  }
  return y;
}
