# Orientações para agentes no RushSpec

## Planejamento

- Consulte `SPEC.md`, `FIRST-PLAN.md` e o plano da fase em `specs/` antes de implementar.
- Trabalhe na fase aprovada e registre decisões e critérios de aceite no plano correspondente. Proponha mudanças de escopo antes de implementá-las.

## Fluxo de entrega

- Siga o [guia de contribuição](CONTRIBUTING.md). Crie branches `<tipo>/<descritor>` a partir de `develop` e use Conventional Commits.
- Integre branches de trabalho por PR para `develop`. A única origem de PR para `main` é `develop`. Após a promoção, sincronize `develop` por avanço rápido e confira que as duas branches apontam para o mesmo commit.

## Ferramentas e organização

- Use pnpm em `frontend/` e uv em `backend/`. Versione os respectivos lockfiles com as alterações de dependências.
- Organize o frontend por funcionalidade, com recursos compartilhados em `frontend/src/shared/`. Use Vitest e Playwright para as verificações pertinentes. A stack do projeto dispensa MSW e PostHog.
- Organize o backend por domínio. Versione as mudanças de esquema com Alembic e valide com PostgreSQL as regras que dependem do banco.
- Isole verificações PostgreSQL no schema `rushspec_test`, usando `search_path=rushspec_test` sem fallback para `public`. Nunca execute a fixture de testes no schema `public`: ela limpa usuários e os registros dependentes antes de cada caso. Em verificações Alembic no schema isolado, defina também `RUSHSPEC_ALEMBIC_VERSION_SCHEMA=rushspec_test` para manter a tabela de versão no mesmo schema.
- Mantenha arquivos `.env` locais fora do Git e registre as variáveis necessárias nos exemplos e na documentação.

## Interface

- Use `BackLink` acima do título em detalhes e formulários. Indique o destino no rótulo em português do Brasil e passe uma rota explícita ao componente.
- Use `Field`, `TextField` e `SelectField` para campos com rótulo visível. Use a classe `app-card` para superfícies com borda e deixe listas dentro de cards sem uma segunda moldura.
- Use laranja vulcânico para ações primárias e estados ativos. Reserve o azul bebê para links contextuais, ações pontuais e séries secundárias dos gráficos.

## Idioma

- Escreva em inglês os segmentos fixos das rotas do frontend e da API, os nomes dos parâmetros e os identificadores do código.
- Escreva em português do Brasil os comentários no código e os textos apresentados ao usuário, incluindo mensagens de erro exibidas pela interface.
- Preserve os dados definidos pelo usuário, como nomes e slugs gerados a partir deles.

Registre aqui os padrões de implementação já acordados e reutilizados no projeto. Mantenha decisões de uma fase no plano correspondente.
