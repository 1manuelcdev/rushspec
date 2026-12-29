# Fase 01 — Fundação e autenticação

**Estado:** Em planejamento.

## Objetivo

Permitir que o administrador acesse o workspace privado e encerre sua sessão. Validar o fluxo completo a partir de uma instalação limpa.

## Estado atual

- Frontend React e API FastAPI executam via Docker Compose, com PostgreSQL persistente.
- O Alembic aplica a migração inicial de usuários e sessões. A API oferece rotas de saúde e de verificação da conexão com o banco.
- O frontend tem roteamento, cliente HTTP e uma página inicial. O fluxo de autenticação e a navegação privada ainda estão pendentes.

## Escopo proposto

1. Criar um comando local idempotente para provisionar o administrador.
2. Implementar login, consulta da sessão e logout na API. Manter as sessões revogáveis no servidor e proteger operações de escrita contra CSRF, conforme o [plano do MVP](../FIRST-PLAN.md).
3. Implementar a tela de login, a proteção das rotas e a navegação base do workspace.
4. Documentar o provisionamento e verificar o fluxo com PostgreSQL e no navegador.

Cadastros de ideias e projetos entram na fase 02.

## Decisões em aberto

- Como o comando local recebe a senha inicial e como o administrador pode redefini-la.
- Qual política de expiração a sessão usa.
- Quais destinos estarão disponíveis no menu durante a fundação.

## Critérios de aceite

- Em uma instalação limpa, as migrações rodam e o comando de provisionamento cria o administrador. Repetir o comando mantém um único cadastro.
- Credenciais válidas permitem abrir o workspace privado. Credenciais inválidas recebem feedback na tela de login.
- Uma sessão autenticada permite consultar a identificação do usuário e acessar uma rota privada. O acesso anônimo é recusado.
- Após o logout, a sessão anterior deixa de conceder acesso. Operações de escrita protegidas recusam requisições que falham na verificação de CSRF.
