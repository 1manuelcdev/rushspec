# RushSpec

Aplicação pessoal para transformar ideias em especificações de software. Consulte a [visão do produto](ABOUT.md), a [especificação](SPEC.md) e o [plano do MVP](FIRST-PLAN.md).

Os planos detalhados e o fluxo de aprovação estão em [`specs/`](specs/README.md).
As convenções de branches, commits e PRs estão no [guia de contribuição](CONTRIBUTING.md).

## Desenvolvimento local com recarga automática

Rode a API e o frontend direto na máquina. O Uvicorn reinicia a API ao salvar código Python e o Vite atualiza a interface ao salvar arquivos do frontend. O PostgreSQL pode rodar como serviço local ou como o único serviço do Compose.

Se a stack completa estiver rodando no Docker, execute `docker compose stop frontend backend` na raiz antes de iniciar os processos locais, para liberar as portas da API e do Vite.

Você precisa de Python 3.12 ou superior com uv e de Node.js 22.12 ou superior com pnpm 12.29.0. Na raiz do repositório, prepare os arquivos de ambiente:

```sh
test -f backend/.env || cp .env.example backend/.env
test -e .env || ln -s backend/.env .env
```

Edite `backend/.env` e preencha `POSTGRES_PASSWORD` com uma senha local. O exemplo usa `rushspec` como nome do banco e do usuário. Mantenha `COOKIE_SECURE=false` para usar a aplicação por HTTP na máquina. Se já houver um `.env` na raiz, confira se ele aponta para `backend/.env` ou se contém a configuração correspondente para o Compose.

### 1. Inicie o PostgreSQL

**Opção A — PostgreSQL instalado na máquina**

Instale o servidor PostgreSQL e o cliente `psql`. Inicie o serviço da sua instalação. Em distribuições Linux com o serviço `postgresql` no systemd, execute:

```sh
sudo systemctl start postgresql
sudo -u postgres psql -d postgres
```

Em outras instalações, abra `psql -d postgres` com o usuário administrador do seu cluster. No prompt do `psql`, crie o usuário e o banco uma vez:

```sql
CREATE ROLE rushspec LOGIN;
\password rushspec
CREATE DATABASE rushspec OWNER rushspec;
\q
```

No comando `\password`, informe a mesma senha de `POSTGRES_PASSWORD` em `backend/.env`. Se o usuário e o banco já existem, reaproveite-os. Configure `POSTGRES_HOST=127.0.0.1` e `POSTGRES_PORT=5432` em `backend/.env`, ajustando a porta se seu PostgreSQL usa outra.

**Opção B — Só o PostgreSQL no Docker**

Em `backend/.env`, use `POSTGRES_HOST=127.0.0.1` e `POSTGRES_PORT=55432`. Na raiz do projeto, execute:

```sh
docker compose up -d --wait db
```

O Compose cria o banco e o usuário na primeira inicialização do volume. Se o volume já existe, use as credenciais com que ele foi criado. Trocar `POSTGRES_PASSWORD` no arquivo não altera a senha do usuário no PostgreSQL existente.

**Confira a conexão**

Para PostgreSQL local, confirme a conexão TCP com o mesmo banco, usuário e senha configurados para a API:

```sh
psql -h 127.0.0.1 -p 5432 -U rushspec -d rushspec -W -c 'SELECT 1;'
```

Se usou o Compose e tem `psql` na máquina, troque a porta para `55432`. Em ambos os casos, a rota de prontidão da API também confirma a conexão após a próxima etapa.

### 2. Instale as dependências e prepare o esquema

Na raiz do projeto, execute:

```sh
cd backend
uv sync --locked
uv run --locked --env-file .env alembic upgrade head
uv run --locked --env-file .env python -m app.cli.admin create
```

O último comando pede o e-mail e solicita a senha duas vezes com digitação oculta. Execute-o ao preparar um banco novo. Se precisar redefinir a senha, troque `create` por `reset-password` para também revogar as sessões existentes.

### 3. Suba a API e o frontend

No terminal em `backend/`:

```sh
uv run --locked --env-file .env uvicorn app.main:app --reload
```

Em outro terminal, a partir da raiz do projeto:

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm run dev
```

Abra o [frontend](http://localhost:5173) e entre com o administrador criado. O Vite envia `/api/` para `http://127.0.0.1:8000`. Confira a [prontidão da API pelo Vite](http://localhost:5173/api/ready) ou abra a [documentação da API](http://127.0.0.1:8000/docs). Se iniciar o Uvicorn em outra porta, ajuste `API_PROXY_TARGET` em `frontend/.env` e reinicie o Vite.

No dia a dia, mantenha o banco e os dois processos rodando. Execute `alembic upgrade head` novamente quando a branch trouxer novas migrações. Para atualizar dependências após mudanças nos lockfiles, rode `uv sync --locked` no backend ou `pnpm install --frozen-lockfile` no frontend.

Para adicionar ou remover dependências do backend, use `uv add <pacote>` ou `uv remove <pacote>` em `backend/` e versione `pyproject.toml` junto com `uv.lock`.

## Executar tudo com Docker Compose

Use os arquivos de ambiente preparados acima. A porta padrão do banco nesse fluxo é `55432`. Na raiz do projeto, suba os três serviços:

```sh
docker compose up --build --wait
```

O backend aplica as migrações do Alembic ao iniciar. Em um banco novo, provisione o administrador com `docker compose exec backend python -m app.cli.admin create`. Acesse o [frontend](http://localhost:5173) e a [documentação da API](http://localhost:8000/docs).

As portas expostas podem ser configuradas com `FRONTEND_PORT`, `BACKEND_PORT` e `POSTGRES_PORT`. O banco fica no volume `postgres_data` e continua disponível após `docker compose down`.
