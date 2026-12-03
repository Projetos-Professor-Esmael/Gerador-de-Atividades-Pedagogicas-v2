export default function Copyright() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-ink">Direitos autorais</h1>
      <div className="space-y-3 rounded-2xl border border-line bg-surface p-5 text-sm leading-relaxed text-ink">
        <p>
          O código deste gerador é disponibilizado sob a licença{" "}
          <strong>MIT</strong>. Você pode usar, estudar, modificar e redistribuir
          livremente, mantendo o aviso de licença.
        </p>
        <p>
          A biblioteca <strong>jsPDF</strong>, usada para exportação em PDF, é
          distribuída sob licença MIT por seus autores.
        </p>
        <h2 className="text-base font-semibold">Conteúdo gerado</h2>
        <p>
          As atividades, desenhos e textos que você cria são seus. As ilustrações
          vetoriais (mandala, flor, estrela, coração, notas musicais e
          microfone) são de domínio livre para uso educacional.
        </p>
        <h2 className="text-base font-semibold">Crédito</h2>
        <p>
          Projeto mantido pela comunidade de educadores. Crédito e código:{" "}
          <a
            href="https://github.com/ProfessorEsmael"
            target="_blank"
            rel="noreferrer"
            className="text-primary hover:underline"
          >
            GitHub do Professor Esmael
          </a>
          .
        </p>
      </div>
    </div>
  );
}
