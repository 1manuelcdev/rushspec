# Fase 01 — Resultado

**Estado:** Concluída.

## Entrega

- A API separa autenticação e health checks em routers. O login emite access token de 15 minutos, refresh token válido por até sete dias e token CSRF. Os tokens de autenticação são opacos, guardados como hashes no PostgreSQL e enviados em cookies `HttpOnly`. O refresh é rotacionado em transação.
- O backend fornece `python -m app.cli.admin create` para provisionar o administrador idempotentemente e `python -m app.cli.admin reset-password` para redefinir a senha e revogar todas as sessões.
- O frontend oferece login, consulta da sessão, renovação automática do access token, rota privada do Workspace e logout.
- As operações de refresh e logout verificam CSRF com cookie acessível ao frontend e cabeçalho `X-CSRF-Token`.

## Verificações

- Backend: 9 testes aprovados com PostgreSQL, cobrindo credenciais, identificação, logout, CSRF, rotação concorrente, validade de sessão, sessões em múltiplos navegadores e provisionamento/redefinição do administrador.
- Banco: Alembic aplicou a revisão inicial e `alembic check` não encontrou diferenças de esquema.
- Frontend: verificação de tipos, lint e build passaram. O Vitest aprovou 1 teste e o Playwright aprovou 3 cenários de navegação e login.
- Compose: validação da configuração e execução dos serviços com PostgreSQL passaram. Os health checks da API e do frontend ficaram prontos.

## Limites do teste de navegador

O cenário Playwright intercepta a resposta HTTP de login para testar a interface. A integração da API com PostgreSQL, cookies, renovação e CSRF é verificada pelos testes FastAPI independentes.
