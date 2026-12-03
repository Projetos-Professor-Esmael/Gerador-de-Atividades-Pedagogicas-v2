export default function Privacy() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-ink">Privacidade</h1>
      <div className="space-y-3 rounded-2xl border border-line bg-surface p-5 text-sm leading-relaxed text-ink">
        <p>
          O <strong>Gerador de Atividades Pedagógicas</strong> foi desenhado para
          respeitar a privacidade de professores e alunos.
        </p>
        <h2 className="text-base font-semibold">Armazenamento local</h2>
        <p>
          Todas as suas informações — nome da instituição, professor(a), tema e as
          listas de palavras de cada atividade — ficam salvas apenas no navegador
          do seu próprio dispositivo, por meio de <em>localStorage</em>. Nada é
          enviado para servidores nossos.
        </p>
        <h2 className="text-base font-semibold">Sem contas e sem rastreamento</h2>
        <p>
          Não exigimos cadastro, não coletamos e-mails e não vendemos dados. O
          app funciona sem internet após o primeiro acesso (PWA).
        </p>
        <h2 className="text-base font-semibold">Arquivos enviados</h2>
        <p>
          A leitura de arquivos TXT, PDF e DOCX (no assistente pedagógico) é
          feita inteiramente no seu navegador. O conteúdo não é transmitido a
          nenhum servidor. A extração deve ser sempre revisada pelo professor.
        </p>
        <h2 className="text-base font-semibold">Formulário de sugestões</h2>
        <p>
          O formulário de sugestões é um Google Forms externo, aberto apenas
          quando você decide enviar uma mensagem. Essa etapa é opcional e
          sujeita à política de privacidade do Google.
        </p>
        <h2 className="text-base font-semibold">Seus direitos</h2>
        <p>
          Você pode apagar todos os dados a qualquer momento limpando o
          armazenamento do site nas configurações do navegador.
        </p>
      </div>
    </div>
  );
}
