# RushSpec

![Banner do RushSpec](.github/assets/rushspec-banner.png)

Aplicação web privada para organizar ideias e projetos de software e transformar decisões de produto e engenharia em especificações claras. O RushSpec reúne objetivo, escopo, requisitos e documentação em um workspace por projeto, para que o contexto continue fácil de consultar durante a implementação.

> **Estado do projeto:** as fases 01 e 02 estão concluídas. A fase 03, que implementa módulos e requisitos, está em planejamento. O produto ainda está em desenvolvimento e o acesso é de uso individual.

## O que já está disponível

- **Acesso privado:** login do administrador, sessões revogáveis, renovação de acesso e logout.
- **Ideias:** cadastro, edição, busca, filtros, arquivamento e conversão em projeto.
- **Projetos:** cadastro direto ou a partir de uma ideia, visão geral, edição, busca, filtros e arquivamento.
- **API:** documentação OpenAPI disponível pelo Swagger UI durante a execução local.
- **Ambiente local:** frontend, API e PostgreSQL podem ser iniciados com Docker Compose.

## Fases de implementação

| Fase | Entrega | Estado |
| --- | --- | --- |
| 01 | Fundação: aplicação web, API, PostgreSQL, autenticação e workspace privado. | Concluída |
| 02 | Ideias e projetos: cadastro, busca, organização e conversão de ideia em projeto. | Concluída |
| 03 | Núcleo da especificação: módulos, requisitos, critérios de aceitação e acompanhamento. | Em planejamento |
| 04 | Documentação técnica em Markdown, com prévia e diagramas Mermaid. | Planejada |
| 05 | Exportação selecionável do contexto do projeto para `CONTEXT.md`. | Planejada |
| 06 | Dashboard, revisão da experiência e entrega do MVP. | Planejada |

O escopo detalhado e os critérios de aceite ficam nos [planos por fase](specs/README.md). Uma descrição curta do projeto está em [ABOUT.md](ABOUT.md), e os requisitos do MVP estão em [SPEC.md](SPEC.md).

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS e React Router.
- **API:** Python, FastAPI, Pydantic e SQLAlchemy.
- **Banco de dados:** PostgreSQL, com esquema versionado por Alembic.
- **Desenvolvimento:** Docker Compose; pnpm no frontend e uv no backend.

O repositório separa a interface e a API. O frontend encaminha chamadas `/api/` para o backend; o backend aplica as migrações do Alembic ao iniciar.

## Executar com Docker Compose

### Pré-requisitos

- Docker com Docker Compose v2.
- Git.

### Preparar o ambiente

Clone o repositório e entre na pasta do projeto:

```sh
git clone https://github.com/1manuelcdev/rushspec.git
cd rushspec
```

Crie a configuração local e defina uma senha para o PostgreSQL em `backend/.env`:

```sh
cp .env.example backend/.env
```

Edite `backend/.env` e preencha `POSTGRES_PASSWORD`. O Compose lê essa configuração pelo arquivo `.env` na raiz:

```sh
ln -s backend/.env .env
```

### Iniciar os serviços

```sh
docker compose up --build --wait
```

Endereços locais padrão:

| Serviço | Endereço |
| --- | --- |
| Aplicação | <http://localhost:5173> |
| Documentação da API | <http://localhost:8000/docs> |
| Verificação da API e do banco | <http://localhost:5173/api/ready> |

Na primeira execução, crie o administrador:

```sh
docker compose exec backend python -m app.cli.admin create
```

O comando solicita e-mail e senha e pode ser executado novamente sem criar outro administrador. Use as credenciais para entrar na aplicação.

Para encerrar os serviços, sem remover os dados persistidos:

```sh
docker compose down
```

O PostgreSQL guarda os dados no volume `postgres_data`. As portas locais padrão são 5173 (frontend), 8000 (API) e 55432 (PostgreSQL); configure `FRONTEND_PORT`, `BACKEND_PORT` e `POSTGRES_PORT` no `.env` para alterá-las.

## Executar frontend e backend fora dos contêineres

É possível manter o PostgreSQL no Docker e executar a interface e a API localmente. Além do Docker, instale Python 3.12 ou superior, uv, Node.js 22.12 ou superior e pnpm 12.29.0.

Inicie o banco:

```sh
docker compose up -d --wait db
```

Em um terminal, instale as dependências, aplique as migrações e inicie a API:

```sh
cd backend
uv sync --locked
uv run --locked --env-file .env alembic upgrade head
uv run --locked --env-file .env python -m app.cli.admin create
uv run --locked --env-file .env uvicorn app.main:app --reload
```

Em outro terminal, instale as dependências e inicie o frontend:

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm run dev
```

O Vite fica em <http://localhost:5173> e encaminha `/api/` para `http://127.0.0.1:8000`. Para apontar para outra origem, defina `API_PROXY_TARGET` em `frontend/.env`.

## Estrutura do repositório

```text
.
├── backend/       # API FastAPI, domínios, migrações e testes
├── frontend/      # Aplicação React e testes de interface
├── specs/         # Planos, decisões e resultados das fases
├── ABOUT.md       # Resumo do produto
├── FIRST-PLAN.md  # Sequência de entregas do MVP
├── SPEC.md        # Especificação do produto
└── docker-compose.yml
```

## Documentação

- [Sobre o RushSpec](ABOUT.md)
- [Especificação do MVP](SPEC.md)
- [Plano geral de implementação](FIRST-PLAN.md)
- [Planos e resultados das fases](specs/README.md)
- [Guia de contribuição](CONTRIBUTING.md)
