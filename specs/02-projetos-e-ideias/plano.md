# Fase 02 — Projetos e ideias

**Estado:** Concluída.

## Objetivo

Sair do workspace privado da fase 01 e chegar à visão geral de um projeto com objetivo e escopo definidos. O administrador pode cadastrar um projeto diretamente ou criá-lo a partir de uma ideia, preservando o registro de origem.

## Base da fase 01

O [resultado da fase 01](../01-fundacao/resultado.md) registra o login, a sessão com access e refresh tokens, a proteção CSRF, o workspace privado e a infraestrutura com FastAPI, PostgreSQL e Alembic. A fase 02 usa essa sessão para identificar o dono dos registros e amplia a navegação privada com **Projetos** e **Ideias**.

O cliente HTTP da fase 01 envia o cabeçalho CSRF nos fluxos de autenticação. A fase 02 estende essa regra às novas operações de escrita e lê o cookie novamente ao repetir uma requisição após o refresh, pois o valor é rotacionado. Ao reabrir o workspace com o access expirado, a consulta inicial de sessão deve tentar a renovação antes de pedir novo login.

## Escopo

| Área | Entrega |
| --- | --- |
| Projetos | Listagem, cadastro direto, visão geral, edição, busca, filtros, arquivamento e exclusão com confirmação. |
| Ideias | Listagem, cadastro, detalhe, edição, busca, filtros, arquivamento e exclusão com confirmação. |
| Conversão | Abrir o formulário de projeto a partir de uma ideia, preencher nome e descrição e permitir ajustes antes de confirmar. Preservar a ideia e permitir navegar para o projeto criado. |
| Navegação | Usar Projetos como entrada do workspace e manter Ideias e Sair acessíveis. Mostrar a origem na visão geral do projeto quando houver vínculo. |

O [plano de implementação do MVP](../../FIRST-PLAN.md) coloca o dashboard completo na fase 06. Módulos, requisitos, documentação e exportação seguem nas fases 03 a 05.

## Dados e comportamento

### Projetos

- Exigir nome e tipo. Campos disponíveis incluem descrição, cliente, objetivo, escopo, fora de escopo, data de início, prazo estimado e URL do repositório. Cliente é opcional inclusive no tipo Comercial. As datas de criação e atualização são geradas pelo sistema.
- Tipos previstos: Pessoal e Comercial. Status inicial: Planejamento. Outros status: Especificação, Desenvolvimento, Concluído, Pausado e Arquivado.
- Gerar slug único na criação, com sufixo em caso de colisão. O slug continua válido após renomear e permanece reservado após a exclusão.
- Buscar por nome e descrição e filtrar por tipo e status. Ordenar pela última atualização, com desempate pelo identificador.
- Exibir projetos arquivados pelo filtro de status e permitir reabri-los. A exclusão lógica retira o projeto das listas e da visão geral e preserva o vínculo de origem.

### Ideias

- Exigir título. Disponibilizar descrição, problema, solução, público-alvo e tags em texto. As datas de criação e atualização são geradas pelo sistema.
- Começar como Rascunho. O administrador pode alterar para Em análise, Validada ou Arquivada. Convertida é atribuído pela conversão e permanece visível na ideia vinculada.
- Buscar por título e descrição e filtrar por status e tag. Usar a mesma ordenação das listas de projetos. Ideias arquivadas ficam disponíveis pelo filtro e podem ser reabertas.
- Retirar definitivamente uma ideia sem projeto após confirmação. Uma ideia convertida continua preservada enquanto o projeto vinculado está ativo; depois da exclusão lógica do projeto, o administrador pode excluir a ideia com confirmação.

### Conversão

- Permitir converter ideias em Rascunho, Em análise ou Validada. Uma ideia arquivada pode ser reaberta antes de converter.
- Criar o projeto e atualizar a ideia para Convertida na mesma transação. Uma referência opcional e única de projeto para ideia no PostgreSQL garante um projeto por ideia, inclusive com pedidos simultâneos. O segundo pedido recebe conflito e a interface indica que a ideia já foi convertida.
- Ao excluir o projeto gerado, manter a ideia como Convertida e indicar que o projeto foi excluído. O administrador pode então excluir a ideia; a API remove primeiro a referência do projeto já excluído e mantém o slug do projeto reservado.

## Ordem de implementação

1. Criar uma nova revisão Alembic para ideias e projetos, com vínculo ao proprietário, unicidade do slug e da origem do projeto. Validar a migração a partir do esquema da fase 01 e em uma instalação limpa.
2. Implementar API e telas de projetos, incluindo navegação privada, visão geral e formulários.
3. Implementar API e telas de ideias, com busca, filtros e gestão de status.
4. Implementar a conversão transacional e a navegação entre os registros.
5. Verificar o fluxo com PostgreSQL e no navegador e registrar o resultado da fase.

Organizar os routers do FastAPI por domínio e as telas por funcionalidade. Usar o usuário autenticado para delimitar leituras e escritas, validar os dados no servidor e aplicar CSRF em todas as mutações. No frontend, reutilizar o cliente HTTP e o TanStack Query, com estados de carregamento, vazio e erro, e confirmação de exclusão.

## Critérios de aceite

- Com sessão válida, criar e editar um projeto direto, consultar seus campos na visão geral e abrir a mesma URL após renomeá-lo. Nomes iguais resultam em slugs distintos.
- Criar, consultar e editar uma ideia. Busca e filtros retornam os registros esperados nas duas listas, incluindo arquivados quando selecionados.
- Arquivar e reabrir registros, confirmar a exclusão antes de aplicá-la e verificar a visibilidade e o vínculo de acordo com as regras acima.
- Abrir o formulário de projeto a partir de uma ideia, editar os valores preenchidos e concluir a conversão. Depois, consultar a ideia original e o projeto vinculado. Cancelar o formulário deixa a ideia intacta.
- Dois pedidos simultâneos convertem a mesma ideia uma única vez. Uma falha na criação mantém a ideia no status anterior. Excluir um projeto convertido mantém a ideia como origem; a API recusa excluí-la enquanto o projeto estiver ativo. Depois da exclusão lógica do projeto, excluir a ideia remove sua referência no projeto oculto e não libera o slug reservado.
- Rejeitar acesso anônimo e escritas sem CSRF válido. Com a sessão ainda renovável, reabrir o workspace após expirar o access e repetir uma escrita após refresh com o novo CSRF.

## Aprovação

Foram aprovados os campos obrigatórios acima, a conversão de qualquer ideia aberta, as regras de exclusão e Projetos como entrada do workspace. O dashboard completo segue na fase 06.

## Refinamento de interface

O workspace usa tema escuro fixo. Projetos, Ideias e a conta ficam na barra lateral no desktop e em uma barra inferior no celular. A barra mostra Início, Ideias e Projetos, identifica a área atual e reúne a conta e a ação de sair em Mais.

A Visão geral é a entrada após o login. Ela apresenta Ideias antes de Projetos, com contagens de registros não arquivados, situação e os três registros mais recentes de cada área. A barra lateral segue a mesma ordem. Detalhes e formulários usam um botão de voltar acima do título, com o destino no rótulo.
