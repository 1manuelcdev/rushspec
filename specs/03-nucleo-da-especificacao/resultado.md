# Fase 03 — Resultado

**Estado:** Concluída.

## Entrega

- Cada projeto tem navegação contextual para Visão geral, Módulos e Requisitos em desktop e mobile.
- Módulos podem ser criados, consultados, editados, excluídos e reordenados. A exclusão remove apenas a associação dos requisitos; os registros continuam disponíveis como transversais ao projeto.
- Requisitos RF, RNF e RN têm identificador imutável e sequencial por projeto e tipo, prioridade, status, módulo opcional, busca, filtros e critérios de aceitação ordenáveis.
- O backend reserva identificadores com contador transacional e bloqueio da linha do projeto. A unicidade por projeto/tipo/número também é garantida no PostgreSQL.
- As rotas de módulos e requisitos exigem sessão e CSRF nas mutações, verificam o projeto proprietário e não aceitam módulos de outro projeto.
- A migração `0bcd8159aba9` cria módulos, requisitos, contadores e critérios de aceitação com as restrições correspondentes.
- A fixture PostgreSQL de testes usa o schema `rushspec_test` e mantém a versão Alembic no mesmo schema quando aplicada fora de `public`.

## Verificações

- PostgreSQL: 20 testes de backend aprovados, cobrindo ciclo de vida, isolamento por projeto e usuário, CSRF, critérios, sequência após exclusão, concorrência e rollback.
- Alembic: migração aplicada desde o banco vazio no schema isolado e incrementalmente; `alembic check` não encontrou divergências.
- Frontend: lint, build e Vitest aprovados. Playwright aprovou seis cenários; o cenário que exige API e credenciais reais foi pulado. Os cenários incluíram cadastro, reordenação de módulos, requisitos, edição de critérios e layout mobile.
