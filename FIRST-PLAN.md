# RushSpec — Plano de implementação do MVP

O primeiro objetivo é usar o RushSpec para especificar um projeto real e gerar o `CONTEXT.md` a partir dos dados cadastrados. O caminho principal vai do login à exportação, passando por ideia, projeto, módulos, requisitos, critérios de aceitação e documentação. A stack da especificação segue como base para um monólito modular com frontend React, API FastAPI e PostgreSQL.

## Sequência de entregas

| Ordem | Entrega | Critério de aceite |
| --- | --- | --- |
| 1 | Fundação. Versionar a especificação em `SPEC.md`, inicializar frontend e backend, configurar Docker Compose, PostgreSQL, SQLAlchemy, Alembic e `.env.example`. Criar o administrador inicial e implementar login, logout, identificação da sessão, rotas privadas e navegação base. Documentar como subir o ambiente no `README.md`. | Em uma instalação limpa, é possível executar as migrações, criar o administrador, fazer login, consultar um recurso privado e verificar que ele exige autenticação após o logout. |
| 2 | Projetos e ideias. Implementar cadastro, edição, busca, filtros, arquivamento e exclusão confirmada. Criar a visão geral do workspace de projeto com os campos da especificação. Implementar a conversão após disponibilizar o cadastro direto de projetos. | É possível criar um projeto diretamente ou a partir de uma ideia. A conversão preserva a ideia, vincula o projeto e ocorre uma única vez, mesmo com dois pedidos simultâneos. Projetos arquivados continuam consultáveis. |
| 3 | Núcleo da especificação. Implementar módulos com ordenação, requisitos RF/RNF/RN com identificadores automáticos, critérios de aceitação, busca, filtros e acompanhamento de status. | É possível cadastrar requisitos com ou sem módulo, pesquisar pelo identificador e atualizar o status. A API rejeita módulos de outro projeto. Excluir um módulo preserva seus requisitos, e excluir um requisito preserva a sequência de identificadores. |
| 4 | Documentação. Implementar cadastro por categoria, busca, filtros, editor e prévia Markdown com Mermaid. | É possível registrar e consultar documentação técnica com diagramas. A prévia aplica sanitização ao conteúdo cadastrado. |
| 5 | Exportação. Gerar `CONTEXT.md` com seleção de seções, cópia e download. Disponibilizar também o download individual de documentos em Markdown. | Os mesmos dados e a mesma seleção resultam no mesmo conteúdo, em ordem estável. Cópia e download usam o mesmo Markdown. A exportação funciona sem serviços de IA e sem alterar o banco. |
| 6 | Dashboard, configurações e entrega. Completar contagens, distribuição por status, projetos recentes e atalhos. Revisar responsividade, acessibilidade, temas, estados da interface e proteção das rotas. Atualizar o guia de instalação, realizar o deploy privado e validar o fluxo em um projeto real. | A navegação global e a do projeto cobrem todos os módulos do MVP. Uma instalação a partir do guia é validada e um projeto real percorre o fluxo completo até a exportação. |

Cada entrega inclui API, interface e verificação do fluxo correspondente. Os testes das regras críticas entram junto com as mudanças, usando PostgreSQL para verificar restrições, transações e concorrência. A interface recebe tratamento de carregamento, erro e listas vazias conforme cada tela entra.

## Decisões propostas para o MVP

| Decisão | Proposta |
| --- | --- |
| Sessão e acesso privado | Servir frontend e API sob a mesma origem no deploy. Usar access e refresh tokens em cookies vinculados a sessões revogáveis no servidor, proteger operações de escrita contra CSRF e criar o administrador por um comando local idempotente. O fluxo está no [plano da Fase 01](specs/01-fundacao/plano.md). Configurar o deploy privado antes de disponibilizar a aplicação. |
| Conversão de ideias | Criar o projeto e marcar a ideia como convertida em uma única transação, com unicidade do vínculo no banco. Preencher o formulário de projeto com título e descrição da ideia e permitir ajustes antes de confirmar. |
| Exclusão e arquivamento | Manter o arquivamento disponível para consulta. Usar exclusão lógica para projetos, ocultando-os das listagens comuns e preservando o vínculo de origem, de modo que excluir um projeto convertido não libere a ideia para nova conversão. Ao excluir um módulo, manter os requisitos no projeto e remover sua associação ao módulo. |
| Identificadores de requisitos | Manter um contador persistente por projeto e tipo, incrementado em transação, com restrição de unicidade no banco. Usar ao menos três dígitos e manter tipo e identificador fixos após a criação. |
| Slug de projeto | Gerar a partir do nome na criação, resolver colisões e conservar o mesmo endereço ao renomear o projeto. |
| Dashboard e configurações | Contar como ativos os projetos em planejamento, especificação ou desenvolvimento. Ordenar recentes pela última atualização. Limitar configurações à preferência de tema, persistida no navegador. |
| Deploy | Escolher a hospedagem até o início da última entrega. Validar acesso privado, migrações e recuperação dos dados no ambiente escolhido. |

## Primeira entrega executável

- Versionar a especificação em `SPEC.md` e criar os diretórios `frontend/` e `backend/`.
- Subir os serviços com Docker Compose e configurar a conexão da API ao PostgreSQL. Criar a primeira migração para usuário e sessão.
- Implementar o comando de criação do administrador e o fluxo de autenticação. Testar credenciais inválidas, acesso anônimo à API privada e invalidação da sessão no logout.
- Entregar a tela de login e o layout privado responsivo com a estrutura da navegação. Validar o fluxo em uma instalação limpa e registrar os comandos no `README.md`.

O primeiro marco de produto vem na entrega 3, quando uma ideia pode virar um projeto com escopo e requisitos rastreáveis por identificador. O aceite final exige documentar e exportar um projeto real. Integrações, IA e demais evoluções continuam na lista de follow-ups da especificação.
