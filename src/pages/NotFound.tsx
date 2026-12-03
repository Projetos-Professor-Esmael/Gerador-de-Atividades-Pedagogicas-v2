import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <p className="text-6xl font-extrabold text-primary">404</p>
      <h1 className="mt-2 text-xl font-bold text-ink">Página não encontrada</h1>
      <p className="mt-1 text-sm text-muted">
        A atividade que você procura não existe.
      </p>
      <Link
        to="/"
        className="mt-4 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-onprimary"
      >
        Voltar ao início
      </Link>
    </div>
  );
}
