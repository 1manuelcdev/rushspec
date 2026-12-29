# RushSpec

Aplicação pessoal para transformar ideias em especificações de software. Consulte a [visão do produto](ABOUT.md), a [especificação](SPEC.md) e o [plano do MVP](FIRST-PLAN.md).

Os planos detalhados e o fluxo de aprovação estão em [`specs/`](specs/README.md).
As convenções de branches, commits e PRs estão no [guia de contribuição](CONTRIBUTING.md).

## Executar com Docker Compose

Em uma instalação nova, use o exemplo para criar `backend/.env` e escolha uma senha local para `POSTGRES_PASSWORD`. O link `.env` na raiz permite que o Compose leia a mesma configuração.

```sh
cp .env.example backend/.env
ln -s backend/.env .env
```

Com os arquivos configurados, execute na raiz.

```sh
docker compose up --build --wait
```

Acesse o [frontend](http://localhost:5173) e a [documentação da API](http://localhost:8000/docs). O frontend encaminha requisições a `/api/` para o backend. A rota [`/api/ready`](http://localhost:5173/api/ready) verifica a conexão com o PostgreSQL.

O backend aplica as migrações do Alembic na inicialização. Para consultar a revisão atual, execute `docker compose exec backend alembic current`. O banco fica no volume `postgres_data` e continua disponível após `docker compose down`.

Após a primeira subida, crie o administrador com `docker compose exec backend python -m app.cli.admin create`. O comando pede e-mail e senha duas vezes sem exibi-los e não altera uma conta existente. Para redefinir a senha e encerrar todas as sessões, use `docker compose exec backend python -m app.cli.admin reset-password`.

As portas padrão são 5173 para o frontend, 8000 para o backend e 55432 para o PostgreSQL. É possível alterá-las em `.env` com `FRONTEND_PORT`, `BACKEND_PORT` e `POSTGRES_PORT`.

## Executar frontend e backend fora dos contêineres

Com `.env` configurado, inicie o PostgreSQL com `docker compose up -d --wait db`.

Em um terminal, inicie a API com Python 3.12 ou superior e uv.

```sh
cd backend
uv sync --locked
uv run --locked --env-file .env alembic upgrade head
uv run --locked --env-file .env python -m app.cli.admin create
uv run --locked --env-file .env uvicorn app.main:app --reload
```

Para alterar as dependências do backend, execute `uv add <pacote>` ou `uv remove <pacote>` em `backend/` e versione juntos `pyproject.toml` e `uv.lock`.

Em outro terminal, a partir da raiz do repositório, inicie o frontend com Node.js 22.12 ou superior e pnpm 12.29.0.

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm run dev
```

A página abre em <http://localhost:5173> e o Vite encaminha `/api/` para a API local na porta 8000. Se iniciar a API em outra porta, defina `API_PROXY_TARGET` em `frontend/.env` ou no ambiente que inicia o Vite.
