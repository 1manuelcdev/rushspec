# RushSpec Frontend

O frontend do RushSpec é uma aplicação de página única (SPA) que consome a API FastAPI. A base usa React 19, TypeScript 7, Vite 8 e pnpm 12 e segue a stack do `idealapp-web` (revisão `7b1b3e7`).

## Stack de referência

| Área                   | Tecnologias                                                            | Papel                                                                                                                      |
| ---------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Aplicação e build      | React, React DOM, TypeScript, Vite, `@vitejs/plugin-react` e pnpm      | Interface por componentes, tipagem, servidor de desenvolvimento, build e gerenciamento de dependências.                    |
| Navegação              | React Router                                                           | Rotas da SPA, layouts e navegação entre telas.                                                                             |
| API e dados remotos    | Axios e TanStack Query                                                 | Cliente HTTP compartilhado e gerenciamento de consultas, mutações e cache da API.                                          |
| Formulários            | React Hook Form, `@hookform/resolvers`, Zod e Formity                  | Estado e validação de formulários com esquemas. O Formity faz parte da referência para formulários em etapas.              |
| Estilos e componentes  | Tailwind CSS, `@tailwindcss/vite`, shadcn/ui, Radix UI, Base UI e ReUI | Estilos utilitários, componentes compartilhados e primitivas de interface.                                                 |
| Elementos de interface | Lucide React, Sonner, cmdk e input-otp                                 | Ícones, notificações, menus de comandos e campos de código.                                                                |
| Utilitários visuais    | class-variance-authority, `cn`, `tw-animate-css` e Fontsource          | Variantes de componentes, composição de classes, animações e fontes hospedadas pela aplicação.                             |
| Tabelas e gráficos     | TanStack Table e Recharts                                              | Tabelas interativas e visualizações de dados.                                                                              |
| Testes                 | Vitest, jsdom e Playwright                                             | Testes unitários e de integração, testes de ponta a ponta no navegador e cobertura pelo provedor V8.                       |
| Qualidade de código    | TypeScript, Oxlint e Oxfmt                                             | Verificação de tipos, lint e formatação automatizada.                                                                      |
| Empacotamento          | Docker, Docker Compose e Nginx                                         | O Compose executa o Vite em desenvolvimento. A imagem de produção serve a SPA com Nginx e encaminha a API na mesma origem. |

## Organização do código

A organização segue a abordagem feature-first. `src/app/` concentra as rotas e os providers. Cada funcionalidade agrupa suas telas, componentes, serviços e modelos em `src/features/<funcionalidade>/`. Componentes compartilhados ficam em `src/shared/ui/` e o cliente Axios fica em `src/shared/api/`, conforme a [especificação do RushSpec](../SPEC.md).

O CLI do shadcn/ui usa o alias `@/` para `src/` e o registro `@reui` declarado em `components.json`. Para adicionar um componente shadcn/ui, use `pnpm exec shadcn add <componente>`.

## Executar localmente

Use Node.js 22.12 ou superior e a versão do pnpm declarada no [`package.json`](package.json). Execute os comandos abaixo no diretório `frontend/`.

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

O Vite abre em <http://localhost:5173> e encaminha `/api/` para a API em `http://127.0.0.1:8000`. Para ajustar o destino local, defina `API_PROXY_TARGET` em `frontend/.env`. Consulte o [README da raiz](../README.md) para subir a API e o PostgreSQL.

Use `pnpm run build` para verificar os tipos e gerar o bundle em `dist/`.

## Verificações

```sh
pnpm run lint
pnpm run format:check
pnpm test
pnpm run test:coverage
pnpm exec playwright install chromium --only-shell
pnpm run test:e2e
```

O Playwright testa o build servido pelo Vite Preview.

## Imagem de produção

Na raiz do repositório, gere a imagem com `docker build --target production -t rushspec-frontend ./frontend`. O Nginx escuta na porta 80 e usa `API_PROXY_TARGET` para encaminhar `/api/`. O destino padrão é `http://backend:8000` e pressupõe que o frontend e o backend estejam na mesma rede Docker.
