import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, MessageSquare } from "lucide-react";
import { hideFeedbackForever } from "../lib/feedback";
import { useTheme } from "../contexts/ThemeContext";

export default function FeedbackModal() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { palette } = useTheme();

  useEffect(() => {
    const h = () => setOpen(true);
    window.addEventListener("cp:ask-feedback", h);
    return () => window.removeEventListener("cp:ask-feedback", h);
  }, []);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-sm rounded-2xl border bg-surface p-5 shadow-2xl"
        style={{ borderColor: palette.line }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Enviar sugestão"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <MessageSquare size={18} style={{ color: palette.accent }} /> Gostou
            do gerador?
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Fechar"
            className="text-muted hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>
        <p className="mt-2 text-sm text-muted">
          Conte o que melhorar ou compartilhe uma ideia. Sua opinião ajuda a
          comunidade de professores.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <button
            onClick={() => {
              hideFeedbackForever();
              setOpen(false);
              navigate("/sugestoes");
            }}
            className="rounded-lg px-4 py-2 text-sm font-medium text-onprimary"
            style={{ background: palette.primary }}
          >
            Enviar sugestão
          </button>
          <button
            onClick={() => setOpen(false)}
            className="rounded-lg border px-4 py-2 text-sm font-medium text-ink hover:bg-surface2"
            style={{ borderColor: palette.line }}
          >
            Agora não
          </button>
          <button
            onClick={() => {
              hideFeedbackForever();
              setOpen(false);
            }}
            className="text-xs text-muted hover:text-ink"
          >
            Não mostrar este aviso novamente
          </button>
        </div>
      </div>
    </div>
  );
}
