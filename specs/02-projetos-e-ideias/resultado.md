# Fase 02 — Resultado

**Estado:** Concluída.

## Entrega

- O workspace abre em Projetos após o login e inclui navegação para Ideias. As duas áreas oferecem cadastro, detalhe, edição, busca, filtros, arquivamento por status e exclusão com confirmação.
- Projetos podem ser criados diretamente ou a partir de uma ideia aberta. A conversão preenche nome e descrição antes da confirmação e grava os dois registros em uma transação. O slug permanece estável em edições e reservado após a exclusão.
- Projetos arquivados continuam disponíveis por filtro. Excluir um projeto oculta o registro e preserva a ideia convertida, que indica quando seu projeto foi excluído.
- Uma ideia convertida não pode ser excluída enquanto seu projeto está ativo. Após a exclusão lógica do projeto, o administrador pode excluir a ideia; a API limpa a referência no projeto oculto antes de remover o registro e mantém o slug reservado.
- A API usa os routers de Ideias e Projetos e identifica o proprietário pela sessão da fase 01. As mutações exigem CSRF. O cliente recupera sessões com access expirado e usa o novo CSRF ao repetir uma escrita.
- A revisão Alembic `0002` cria as tabelas e garante a unicidade do slug e do vínculo entre ideia e projeto.

## Verificações

- PostgreSQL e FastAPI aprovaram 14 testes, incluindo as regras da fase 01 e os ciclos de vida, isolamento por proprietário, CSRF, conversão concorrente e rollback da fase 02.
- Alembic aplicou a revisão `0002` sobre `0001` e executou ambas em um banco vazio. O comando `alembic check` confirmou o alinhamento do esquema.
- Lint, compilação do frontend e Vitest passaram. Playwright aprovou quatro cenários, incluindo um com a API real e PostgreSQL que cobre login, recuperação da sessão, escrita após refresh, conversão, confirmação de exclusão e logout.

Para repetir o cenário de integração no navegador, use uma API apontada para um banco de teste migrado e com administrador provisionado. Em `frontend/`, defina `API_PROXY_TARGET` com a origem dessa API e `RUSHSPEC_E2E_EMAIL` e `RUSHSPEC_E2E_PASSWORD` com as credenciais do administrador de teste. Execute `pnpm test:e2e`. O cenário grava registros no banco de teste e usa títulos únicos por execução.
