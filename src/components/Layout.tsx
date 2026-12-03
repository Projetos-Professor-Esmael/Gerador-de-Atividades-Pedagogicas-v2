import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import ActivityNav from "./ActivityNav";
import ThemeSwitcher from "./ThemeSwitcher";
import FeedbackModal from "./FeedbackModal";

function Footer() {
  return (
    <footer className="no-print border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-4">
          <Link to="/" className="hover:text-ink">
            Início
          </Link>
          <Link to="/sugestoes" className="hover:text-ink">
            Enviar sugestão
          </Link>
          <Link to="/privacidade" className="hover:text-ink">
            Privacidade
          </Link>
          <Link to="/direitos" className="hover:text-ink">
            Direitos autorais
          </Link>
        </div>
        <a
          href="https://github.com/ProfessorEsmael"
          target="_blank"
          rel="noreferrer"
          className="text-primary hover:underline"
        >
          Crédito: GitHub do Professor Esmael
        </a>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register(`${import.meta.env.BASE_URL}sw.js`)
        .catch((error: unknown) =>
          console.error("Service worker registration failed", error)
        );
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold text-ink">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-onprimary">
              AP
            </span>
            <span className="text-sm sm:text-base">Gerador de Atividades</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/sugestoes"
              className="hidden text-sm text-muted hover:text-ink sm:inline"
            >
              Sugestões
            </Link>
            <ThemeSwitcher />
          </div>
        </div>
        <ActivityNav />
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <Footer />
      <FeedbackModal />
    </div>
  );
}
