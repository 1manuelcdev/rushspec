# Fluxo de contribuição

1. Para cada mudança, sincronize `develop` e crie uma branch no formato `<tipo>/<descritor>`, como `feat/login` ou `docs/fase-01-autenticacao`. Use um descritor curto em kebab-case.
2. Use Conventional Commits no formato `<tipo>(<escopo opcional>): <descrição>`. Um exemplo é `feat(auth): implementar login`.
3. Abra um PR da branch de trabalho para `develop`. Use um título convencional que inclua o identificador da mudança, como `feat: feat/login`.
4. Promova as mudanças por um PR com base `main` e origem `develop`. Use um título convencional, como `chore: chore/promover-develop`. Integre esse PR com um commit de merge para preservar o histórico compartilhado entre as duas branches.
5. Após integrar o PR em `main`, atualize `develop` com avanço rápido a partir de `main` e publique a atualização. Confirme que as duas branches apontam para o mesmo commit antes de iniciar outra mudança.

Tipos comuns incluem `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci` e `chore`.
