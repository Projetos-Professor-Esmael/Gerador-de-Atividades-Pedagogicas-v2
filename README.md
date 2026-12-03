# Gerador de Atividades Pedagógicas

Aplicação React + TypeScript + Vite para criar atividades pedagógicas no navegador.

## Desenvolvimento local

```sh
npm ci
npm run dev
```

Para validar a versão de produção:

```sh
npm run build
npm run preview
```

## Publicação no GitHub Pages

O workflow em `.github/workflows/pages.yml` compila e publica a aplicação ao
enviar alterações para `main` ou `master`. No repositório, configure **Settings
> Pages > Build and deployment > Source** para **GitHub Actions**.

O caminho-base é detectado a partir do nome do repositório durante o build,
incluindo a exceção de sites de usuário/organização (`*.github.io`). A aplicação
usa rotas com hash para que navegação e recarregamento funcionem em hospedagem
estática, como o GitHub Pages.
