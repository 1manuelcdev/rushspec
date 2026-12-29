# Fase 01 — Fundação e autenticação

**Estado:** Concluída.

## Objetivo

Permitir que o administrador acesse o workspace privado e encerre sua sessão. Validar o fluxo completo a partir de uma instalação limpa.

## Estado atual

- Frontend React e API FastAPI executam via Docker Compose, com PostgreSQL persistente.
- O Alembic aplica a migração inicial de usuários e sessões. A API oferece rotas de saúde e de verificação da conexão com o banco.
- O frontend tem roteamento, cliente HTTP e uma página inicial. O fluxo de autenticação e a navegação privada ainda estão pendentes.

## Escopo

1. Criar um comando local idempotente para provisionar o administrador.
2. Implementar login, renovação de tokens, consulta da sessão e logout na API. Proteger operações de escrita contra CSRF.
3. Implementar a tela de login, a proteção das rotas e a navegação base do workspace.
4. Documentar o provisionamento e verificar o fluxo com PostgreSQL e no navegador.

Cadastros de ideias e projetos entram na fase 02.

## Decisões

- O comando de criação pede e-mail e senha com digitação oculta. Um comando separado redefine a senha e revoga todas as sessões.
- O login emite um access token com validade de 15 minutos e um refresh token ligado à sessão. Os dois são opacos e enviados em cookies `HttpOnly`. A API consulta a sessão no servidor para validar o acesso.
- O refresh token permite renovar o acesso por até sete dias a partir do login, inclusive após fechar o navegador. A renovação rotaciona o refresh token em uma transação e preserva o prazo original da sessão.
- Cada navegador tem sua própria sessão. O logout revoga a sessão atual e invalida seus dois tokens.
- A tela privada inicial exibe o workspace, o e-mail do administrador e a opção **Sair**. Ideias e Projetos entram na navegação na fase 02.
- O CSRF protege endpoints que mudam estado e usam cookies de autenticação. O navegador envia os cookies automaticamente, inclusive quando um site externo tenta iniciar uma requisição. A aplicação lê o cookie CSRF acessível ao JavaScript e o envia também no cabeçalho `X-CSRF-Token`. A API exige que os dois valores coincidam e valida o hash associado à sessão. Um site externo não pode ler o cookie devido à política de mesma origem. O access e o refresh continuam em cookies `HttpOnly`, indisponíveis ao JavaScript.

## Critérios de aceite

- Em uma instalação limpa, as migrações rodam e o comando de provisionamento cria o administrador. Repetir o comando mantém um único cadastro.
- Credenciais válidas permitem abrir o workspace privado. Credenciais inválidas recebem feedback na tela de login.
- Uma sessão autenticada permite consultar a identificação do usuário e acessar uma rota privada. O acesso anônimo é recusado.
- Após 15 minutos, o access token expira. Um refresh token válido emite novo access token e substitui o refresh token usado. Duas tentativas concorrentes com o mesmo refresh token só podem rotacioná-lo uma vez.
- A renovação funciona após reabrir o navegador dentro dos sete dias. Ao fim desse prazo, a aplicação exige novo login.
- Após o logout, a sessão anterior deixa de conceder acesso. Operações de escrita protegidas recusam requisições que falham na verificação de CSRF.
- O logout em um navegador preserva a sessão do outro. Redefinir a senha revoga todas as sessões.
