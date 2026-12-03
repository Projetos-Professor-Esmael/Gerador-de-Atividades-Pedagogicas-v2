import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ACTIVITIES } from "../lib/activities";
import { WifiOff, Lock, BookOpen, Download, Sparkles } from "lucide-react";

const STEPS = [
  "Escolha uma atividade no menu ou nos cartões abaixo.",
  "Digite as palavras (ou clique em “Usar exemplo”) e ajuste as opções.",
  "Gere a atividade, confira a prévia jogável e baixe o PDF A4.",
];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-10">
        <span className="inline-flex items-center gap-1 rounded-full bg-surface2 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles size={14} /> Gratuito • Sem cadastro • Funciona offline
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-ink sm:text-4xl">
          Gerador de Atividades Pedagógicas
        </h1>
        <p className="mt-3 max-w-2xl text-muted">
          Crie caça-palavras, cruzadinhas, bingo, associação, memória, quiz,
          palavras embaralhadas, criptogramas e desenhos para colorir em PDF.
          Tudo no navegador, com cabeçalho de identificação, gabarito e temas
          visuais.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/caca-palavras"
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-onprimary"
          >
            Começar agora
          </Link>
          <a
            href="#como-usar"
            className="rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface2"
          >
            Como usar
          </a>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Feature icon={<WifiOff size={18} />} title="Offline">
            Após o primeiro acesso, funciona sem internet (PWA).
          </Feature>
          <Feature icon={<Lock size={18} />} title="Privado">
            Dados ficam no seu navegador. Nada é enviado a servidores.
          </Feature>
          <Feature icon={<Download size={18} />} title="PDF A4">
            Exportação com cabeçalho, gabarito e rodapé institucional.
          </Feature>
        </div>
      </section>

      <section id="como-usar" className="scroll-mt-24">
        <h2 className="text-xl font-bold text-ink">Como usar</h2>
        <ol className="mt-3 space-y-2">
          {STEPS.map((s, i) => (
            <li
              key={i}
              className="flex gap-3 rounded-xl border border-line bg-surface p-3 text-sm text-ink"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-onprimary">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
          <BookOpen size={20} className="text-primary" /> Atividades
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACTIVITIES.map((a) => {
            const Icon = a.icon;
            return (
              <Link
                key={a.to}
                to={a.to}
                className="group rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-primary"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-surface2 text-primary">
                    <Icon size={20} />
                  </span>
                  <h3 className="font-semibold text-ink">{a.label}</h3>
                </div>
                <p className="mt-2 text-sm text-muted">{a.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Feature({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2 font-semibold text-ink">
        <span className="text-primary">{icon}</span>
        {title}
      </div>
      <p className="mt-1 text-sm text-muted">{children}</p>
    </div>
  );
}
