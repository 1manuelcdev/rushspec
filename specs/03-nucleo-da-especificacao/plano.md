# Fase 03 — Núcleo da especificação

**Estado:** Em planejamento.

## Objetivo

Permitir que o administrador estruture o escopo de um projeto com módulos e requisitos rastreáveis, organize os módulos, associe requisitos a eles quando fizer sentido e acompanhe a implementação por status e critérios de aceitação.

## Base das fases anteriores

A [Fase 01](../01-fundacao/resultado.md) fornece autenticação privada com access e refresh tokens, verificação CSRF e a base FastAPI, PostgreSQL e Alembic. A [Fase 02](../02-projetos-e-ideias/resultado.md) fornece projetos, slugs estáveis, exclusão lógica e a navegação principal do workspace. Esta fase acrescenta áreas ao workspace de cada projeto sem alterar o ciclo de vida já entregue.

O [plano do MVP](../../FIRST-PLAN.md) define o núcleo da especificação como a terceira entrega. Documentação complementar e exportação permanecem nas Fases 04 e 05; os indicadores completos do dashboard permanecem na Fase 06.

## Escopo

| Área | Entrega |
| --- | --- |
| Navegação contextual | Ampliar o detalhe do projeto com destinos para Visão geral, Módulos e Requisitos, em desktop e mobile. |
| Módulos | Listar, criar, editar, excluir e reordenar módulos de um projeto. Mostrar nome e descrição e comunicar quando não há módulos. |
| Requisitos | Listar, criar, visualizar, editar e excluir RF, RNF e RN. Associar a um módulo do mesmo projeto ou deixar o requisito transversal. |
| Identificadores | Gerar identificadores previsíveis, únicos por projeto e tipo, sem reutilizar números excluídos e sem permitir alteração manual. |
| Critérios de aceitação | Manter uma lista ordenada de critérios em cada requisito, editável junto ao requisito. |
| Pesquisa e filtros | Buscar requisitos por identificador, título ou descrição e filtrar por tipo, módulo, prioridade e status. |
| Acompanhamento | Atualizar prioridade e status do requisito e apresentar seus valores atuais nas listas e no detalhe. |
| Persistência | Versionar o esquema com Alembic e verificar isolamento, integridade referencial, unicidade e concorrência em PostgreSQL. |

## Fora do escopo

- Documentos Markdown, preview, diagramas e busca documental, que pertencem à Fase 04.
- Geração ou exportação de `CONTEXT.md`, que pertence à Fase 05.
- Colaboração, atribuição a usuários, comentários, anexos, histórico de auditoria e dependências entre requisitos.
- Contagens e gráficos completos do dashboard, previstos para a Fase 06.
- Notificações, automações ou integrações com serviços externos.

## Decisões propostas

As decisões desta seção são propostas para aprovação antes da implementação.

| Decisão | Proposta |
| --- | --- |
| Campos do módulo | Nome obrigatório de até 200 caracteres e descrição opcional. A ordem é mantida pelo sistema dentro do projeto. |
| Ordenação dos módulos | Criar módulo novo ao final. Reordenar enviando a lista completa de IDs na nova ordem; rejeitar IDs ausentes, duplicados, inexistentes ou de outro projeto. Persistir a alteração como uma operação atômica. |
| Exclusão de módulo | Excluir apenas o módulo. Requisitos associados permanecem no projeto como transversais, com a associação removida; nenhuma exclusão em cascata de requisitos. |
| Campos do requisito | Tipo, título e projeto são obrigatórios. Descrição é opcional. Prioridade inicial **Média** e status inicial **Rascunho**. |
| Tipos e valores | Usar `RF`, `RNF` e `RN`; prioridades `Baixa`, `Média`, `Alta` e `Crítica`; status `Rascunho`, `Definido`, `Em implementação`, `Implementado` e `Descartado`. |
| Identificador | Sequência independente por projeto e tipo, exibida com ao menos três dígitos (`RF-001`, `RNF-001`, `RN-001`). Tipo e identificador não mudam depois da criação. A exclusão não devolve o número. |
| Concorrência de identificadores | Manter um contador transacional por projeto e tipo, bloquear sua linha ao reservar o próximo número e gravar o requisito na mesma transação. Uma falha reverte ambos; criações concorrentes nunca recebem o mesmo identificador. |
| Critérios de aceitação | Lista ordenada de textos não vazios, podendo estar vazia. Salvar a lista junto com o requisito; adicionar, editar, remover e reordenar os itens nesse formulário. Alterar critérios atualiza a data de atualização do requisito. |
| Pesquisa e ordenação | Busca textual sem distinção entre maiúsculas e minúsculas sobre identificador, título e descrição. Filtros combináveis. Ordenação padrão por atualização mais recente, com identificador como desempate e ordenação estável. |
| Ciclo de vida do projeto | Requisitos e módulos pertencem a um projeto. Projeto arquivado continua consultável e editável conforme a Fase 02; projeto excluído logicamente retorna não encontrado nas rotas de detalhe e não aceita mutações. |
| Exclusão de requisito | Excluir com confirmação explícita. O identificador removido continua reservado pela sequência persistente. |

## Rotas e contratos propostos

Os segmentos fixos, parâmetros e campos da API permanecem em inglês, de acordo com `AGENTS.md`. Usar recursos aninhados pelo slug do projeto para que a autorização e a validação de pertencimento ocorram no mesmo contexto:

- `GET|POST /api/projects/{project_slug}/modules`
- `GET|PATCH|DELETE /api/projects/{project_slug}/modules/{module_id}`
- `PUT /api/projects/{project_slug}/modules/order`
- `GET|POST /api/projects/{project_slug}/requirements`
- `GET|PATCH|DELETE /api/projects/{project_slug}/requirements/{requirement_id}`

O frontend deve usar segmentos equivalentes em inglês sob `/projects/{slug}/...`. O `project_slug` não substitui a validação de propriedade: toda leitura e mutação deve exigir sessão válida, CSRF nas escritas, projeto pertencente ao usuário e módulo associado ao mesmo projeto.

## Ordem de implementação

1. Criar os modelos de módulo, requisito, contador de identificadores e critério de aceitação, mais a migração Alembic. Definir índices e restrições que garantam isolamento, unicidade e integridade referencial.
2. Implementar serviços e rotas por domínio. Transacionar a reserva do identificador e a gravação do requisito; validar projeto e módulo no servidor.
3. Implementar a navegação contextual e as telas de módulos: lista vazia, cadastro, edição, exclusão e reordenação.
4. Implementar as telas de requisitos: listagem, detalhe, formulário, critérios ordenáveis, busca, filtros, status e prioridade.
5. Cobrir as regras com testes de API em PostgreSQL e o fluxo principal com testes de interface; executar migração incremental e instalação limpa.
6. Registrar o resultado, os comandos de verificação e limitações observadas em `resultado.md` após todos os critérios serem atendidos.

## Critérios de aceite

- Em um projeto ativo, criar, consultar, editar e excluir módulos. A lista mostra a ordem salva e a reordenação persiste após recarregar.
- Recusar a reordenação quando a lista tiver IDs repetidos, faltar módulo pertencente ao projeto ou incluir módulo de outro projeto.
- Excluir um módulo remove sua associação dos requisitos, preserva seus dados e mantém esses requisitos disponíveis como transversais.
- Criar um requisito de cada tipo e receber identificadores independentes no formato definido. Editar o requisito não altera tipo nem identificador.
- Excluir um requisito e verificar, inclusive após reiniciar a API, que a próxima criação do mesmo tipo e projeto não reutiliza seu identificador.
- Executar criações concorrentes do mesmo tipo e projeto no PostgreSQL e confirmar que todas recebem identificadores distintos. Simular falha após reservar o número e confirmar que a transação não deixa requisito parcial nem consome a sequência.
- Associar requisito a módulo do mesmo projeto e permitir requisito sem módulo. Rejeitar módulo de outro projeto, inclusive quando IDs válidos existem na base.
- Adicionar, editar, remover e reordenar critérios; confirmar que a ordem reaparece igual após consultar o requisito e que a data de atualização muda.
- Pesquisar por identificador, título e descrição; combinar os filtros de tipo, módulo, prioridade e status e receber apenas resultados correspondentes.
- Alterar prioridade e status e confirmar que lista e detalhe exibem os valores salvos, inclusive os estados vazios e erros da interface.
- Rejeitar acesso anônimo, mutações sem CSRF válido, referências de projeto de outro usuário e acesso a projeto excluído logicamente.
- Aplicar as migrações desde o esquema da Fase 02 e em banco vazio; `alembic check` não aponta divergência.
- Navegar entre Visão geral, Módulos e Requisitos no desktop e no mobile sem perder o contexto do projeto. Rotas desconhecidas e slugs inválidos apresentam o estado de não encontrado existente.

## Aprovação

Plano em revisão. A implementação só começa depois que o responsável aprovar o escopo e as decisões propostas, ou registrar as alterações desejadas.
