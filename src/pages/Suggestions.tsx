import { useEffect, useState } from "react";
import { ExternalLink, MessageSquare } from "lucide-react";

// Substitua pelo link do seu Google Forms (mantenha ?embedded=true).
const FORM_SRC =
  "https://docs.google.com/forms/d/e/REPLACE_WITH_YOUR_FORM/viewform?embedded=true";

export default function Suggestions() {
  const [online, setOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-ink">
          <MessageSquare size={22} className="text-primary" /> Enviar sugestão
        </h1>
        <p className="text-sm text-muted">
          Sua opinião ajuda a melhorar o gerador para toda a comunidade de
          professores.
        </p>
      </header>

      <div className="rounded-2xl border border-line bg-surface p-4">
        <a
          href={FORM_SRC.replace("?embedded=true", "")}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
        >
          <ExternalLink size={16} /> Abrir formulário em nova aba
        </a>
        <p className="mt-2 text-xs text-muted">
          Observação: este formulário é um placeholder. Edite a constante{" "}
          <code className="rounded bg-surface2 px-1">FORM_SRC</code> em{" "}
          <code className="rounded bg-surface2 px-1">src/pages/Suggestions.tsx</code>{" "}
          com o link do seu Google Forms (mantenha <code>?embedded=true</code>).
        </p>
      </div>

      {online ? (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <iframe
            title="Formulário de sugestões"
            src={FORM_SRC}
            className="h-[640px] w-full"
            loading="lazy"
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface2 p-6 text-center">
          <p className="text-sm text-ink">
            Você está offline. O formulário precisa de internet.
          </p>
          <a
            href={FORM_SRC.replace("?embedded=true", "")}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-onprimary"
          >
            <ExternalLink size={16} /> Abrir formulário em outra aba
          </a>
        </div>
      )}
    </div>
  );
}
