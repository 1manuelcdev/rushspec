# RushSpec

Aplicação privada para transformar ideias em especificações de software. Consulte a [visão do produto](ABOUT.md), a [especificação](SPEC.md) e o [plano do MVP](FIRST-PLAN.md).

## Executar localmente

Em um terminal, inicie a API com Python 3.12 ou superior e uv.

```sh
cd backend
uv sync --locked
uv run --locked uvicorn app.main:app --reload
```

Em outro terminal, a partir da raiz do repositório, inicie o frontend com Node.js 22.12 ou superior e npm.

```sh
cd frontend
npm ci
npm run dev
```

A página abre em <http://localhost:5173>. A documentação da API fica em <http://127.0.0.1:8000/docs>. Em desenvolvimento, o Vite encaminha as requisições a `/api/` para a API. Consulte <http://localhost:5173/api/health> para verificar a conexão entre os serviços.
