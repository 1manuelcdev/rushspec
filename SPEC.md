# RushSpec — Especificação do MVP

## 1. Visão geral

O RushSpec é uma aplicação web privada para gerenciamento de ideias, projetos e especificações de software, direcionada inicialmente ao uso pessoal de um desenvolvedor freelancer.

Seu objetivo é centralizar informações de negócio e engenharia de software, permitindo transformar ideias e necessidades de clientes em especificações estruturadas, organizadas e exportáveis.

## 2. Objetivos

- Centralizar ideias de projetos pessoais e comerciais.
- Organizar projetos de software em um único ambiente.
- Documentar escopos, requisitos e regras de negócio.
- Registrar decisões técnicas e arquiteturais.
- Facilitar a preparação de contexto para agentes de desenvolvimento com IA.
- Reduzir a fragmentação de informações entre ferramentas.

## 3. Premissas

- A aplicação será inicialmente de uso pessoal e privado.
- O sistema será single-user, sem colaboração ou gerenciamento de equipes.
- Projetos poderão ser pessoais ou comerciais.
- A engenharia de requisitos será o núcleo da aplicação.
- Informações estruturadas terão prioridade sobre documentos isolados.
- O sistema deverá funcionar independentemente de serviços de inteligência artificial.
- A interface deverá ser minimalista, responsiva e orientada à produtividade.
- O MVP deverá priorizar simplicidade, manutenibilidade e rapidez de desenvolvimento.
- Os dados deverão ser exportáveis em formatos abertos.

## 4. Stack tecnológica

### Frontend

- React
- Vite
- TypeScript
- React Router
- Tailwind CSS
- shadcn/ui
- TanStack Query
- React Hook Form
- Zod
- Lucide Icons

### Backend

- Python
- FastAPI
- Pydantic
- SQLAlchemy
- Alembic

### Banco de dados

- PostgreSQL

### Infraestrutura

- Docker
- Docker Compose
- GitHub
- Variáveis de ambiente para configuração

### Arquitetura

- Monólito modular.
- API REST.
- Separação entre frontend e backend.
- Organização feature-first no frontend.
- Organização por domínios no backend.
- Documentação da API via OpenAPI.

## 5. Módulos do MVP

### 5.1. Autenticação

Acesso privado à aplicação.

Funcionalidades:

- Login.
- Renovação do acesso por refresh token.
- Logout.
- Identificação do usuário autenticado.
- Proteção de rotas privadas.
- Criação inicial do usuário administrador.

Não haverá cadastro público de usuários.

O acesso usa access e refresh tokens vinculados a sessões revogáveis no servidor. Os prazos, a rotação e o provisionamento do administrador estão no [plano da Fase 01](specs/01-fundacao/plano.md).

### 5.2. Dashboard

Visão geral do workspace.

Funcionalidades:

- Quantidade de projetos ativos.
- Quantidade de ideias registradas.
- Projetos recentes.
- Distribuição de projetos por status.
- Acesso rápido à criação de ideias e projetos.

### 5.3. Ideias

Registro de ideias que ainda não constituem projetos formalizados.

Atributos:

- Título.
- Descrição.
- Problema identificado.
- Solução proposta.
- Público-alvo.
- Tags.
- Status.
- Data de criação.
- Data de atualização.

Status possíveis:

- Rascunho.
- Em análise.
- Validada.
- Convertida.
- Arquivada.

Funcionalidades:

- Criar, visualizar, editar e excluir ideias.
- Buscar e filtrar ideias.
- Arquivar ideias.
- Converter uma ideia em projeto.

A conversão deverá preservar a ideia original e estabelecer um vínculo com o projeto criado.

### 5.4. Projetos

Entidade central da aplicação.

Atributos:

- Nome.
- Identificador único (slug).
- Descrição.
- Tipo.
- Nome do cliente (opcional).
- Objetivo.
- Escopo.
- Fora de escopo.
- Status.
- Data de início (opcional).
- Prazo estimado (opcional).
- URL do repositório (opcional).
- Data de criação.
- Data de atualização.

Tipos:

- Pessoal.
- Comercial.

Status possíveis:

- Planejamento.
- Especificação.
- Desenvolvimento.
- Concluído.
- Pausado.
- Arquivado.

Funcionalidades:

- Criar, visualizar, editar e excluir projetos.
- Buscar e filtrar projetos.
- Alterar status.
- Arquivar projetos.
- Acessar o workspace individual de cada projeto.

### 5.5. Módulos de software

Permitir a divisão funcional de um projeto.

Atributos:

- Projeto associado.
- Nome.
- Descrição.
- Ordem de apresentação.

Funcionalidades:

- Criar, editar e excluir módulos.
- Listar módulos de um projeto.
- Associar requisitos aos módulos.
- Reordenar módulos.

Exemplos:

- Autenticação.
- Usuários.
- Financeiro.
- Contratos.

### 5.6. Requisitos

Gerenciamento estruturado dos requisitos de software.

Tipos:

- RF — Requisito funcional.
- RNF — Requisito não funcional.
- RN — Regra de negócio.

Atributos:

- Projeto associado.
- Módulo associado (opcional).
- Identificador.
- Tipo.
- Título.
- Descrição.
- Prioridade.
- Status.
- Critérios de aceitação.
- Data de criação.
- Data de atualização.

Prioridades:

- Baixa.
- Média.
- Alta.
- Crítica.

Status possíveis:

- Rascunho.
- Definido.
- Em implementação.
- Implementado.
- Descartado.

Funcionalidades:

- Criar, visualizar, editar e excluir requisitos.
- Gerar identificadores automaticamente.
- Filtrar por tipo, módulo, prioridade e status.
- Buscar por título, descrição ou identificador.
- Adicionar e remover critérios de aceitação.
- Alterar o status de implementação.

Exemplo:

**RF-001 — Autenticação de usuários**

O sistema deverá permitir que usuários autenticados acessem as funcionalidades privadas da aplicação.

Critérios de aceitação:

- Permitir autenticação por e-mail e senha.
- Rejeitar credenciais inválidas.
- Proteger rotas privadas.

### 5.7. Documentação

Área para registrar informações complementares do projeto em Markdown.

Categorias:

- Especificação.
- Arquitetura.
- Modelagem de dados.
- API.
- Decisão técnica.
- Anotação.
- Outros.

Atributos:

- Projeto associado.
- Título.
- Categoria.
- Conteúdo Markdown.
- Data de criação.
- Data de atualização.

Funcionalidades:

- Criar, visualizar, editar e excluir documentos.
- Editor Markdown com preview.
- Renderização de diagramas Mermaid.
- Busca e filtragem por categoria.
- Exportação individual em Markdown.

### 5.8. Exportação de contexto

Permitir a consolidação das informações de um projeto em um documento Markdown.

Informações exportáveis:

- Visão geral do projeto.
- Objetivos.
- Escopo e fora de escopo.
- Módulos.
- Requisitos funcionais.
- Requisitos não funcionais.
- Regras de negócio.
- Critérios de aceitação.
- Documentação técnica.

Funcionalidades:

- Selecionar as seções que serão exportadas.
- Gerar um arquivo `CONTEXT.md`.
- Copiar o conteúdo para a área de transferência.
- Baixar o arquivo gerado.

A exportação deverá ser determinística, baseada nos dados cadastrados, sem depender de LLMs.

## 6. Navegação

### Navegação global

Use uma barra lateral no desktop e uma barra inferior no celular.

- Dashboard.
- Ideias.
- Projetos.

### Navegação contextual do projeto

- Visão geral.
- Módulos.
- Requisitos.
- Documentação.
- Exportação.

## 7. Modelo de dados conceitual

Entidades principais:


| Entidade            | Responsabilidade               |
| ------------------- | ------------------------------ |
| User                | Usuário administrador          |
| Idea                | Registro de ideias             |
| Project             | Gerenciamento de projetos      |
| Module              | Divisão funcional do software  |
| Requirement         | Requisitos e regras de negócio |
| AcceptanceCriterion | Critérios de aceitação         |
| Document            | Documentação complementar      |


Relacionamentos:

- User 1:N Idea.
- User 1:N Project.
- Idea 1:0..1 Project.
- Project 1:N Module.
- Project 1:N Requirement.
- Project 1:N Document.
- Module 1:N Requirement.
- Requirement 1:N AcceptanceCriterion.

A associação entre Requirement e Module será opcional, permitindo requisitos transversais ao projeto.

## 8. Regras de negócio

- RN-001: Todo projeto deverá possuir um nome e um identificador único.
- RN-002: Projetos pessoais não precisam possuir um cliente associado.
- RN-003: Uma ideia poderá ser convertida em apenas um projeto.
- RN-004: Todo requisito deverá pertencer a um projeto.
- RN-005: A associação de um requisito a um módulo será opcional.
- RN-006: Os identificadores dos requisitos deverão ser únicos por projeto e tipo.
- RN-007: Identificadores de requisitos excluídos não deverão ser reutilizados.
- RN-008: Um requisito somente poderá ser associado a módulos do mesmo projeto.
- RN-009: A exclusão de um módulo não deverá excluir seus requisitos.
- RN-010: Projetos arquivados deverão permanecer disponíveis para consulta.
- RN-011: Operações destrutivas deverão exigir confirmação.
- RN-012: A exportação não deverá modificar os dados do projeto.

## 9. Requisitos não funcionais

### Segurança

- Senhas armazenadas utilizando hash seguro.
- Autenticação obrigatória para recursos privados.
- Validação de dados no backend.
- Proteção contra acesso não autorizado.
- Sanitização da renderização de Markdown.
- Segredos armazenados em variáveis de ambiente.

### Usabilidade

- Interface responsiva.
- Tema escuro.
- Feedback visual para operações.
- Estados de carregamento, erro e conteúdo vazio.
- Navegação consistente.
- Acessibilidade básica.

### Manutenibilidade

- Tipagem estática no frontend.
- Type hints no backend.
- Migrações versionadas.
- Componentes reutilizáveis.
- Separação de responsabilidades.
- Testes automatizados para regras de negócio críticas.
- Documentação das instruções de execução.

### Portabilidade

- Execução local por Docker Compose.
- Exportação de especificações em Markdown.
- Persistência em PostgreSQL.

## 10. Estrutura inicial do repositório

```
rushspec/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── ideas/
│   │   │   ├── projects/
│   │   │   ├── modules/
│   │   │   ├── requirements/
│   │   │   ├── documents/
│   │   │   └── export/
│   │   └── shared/
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── db/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── ideas/
│   │   │   ├── projects/
│   │   │   ├── modules/
│   │   │   ├── requirements/
│   │   │   ├── documents/
│   │   │   └── export/
│   │   └── main.py
│   ├── migrations/
│   ├── tests/
│   └── pyproject.toml
├── docker-compose.yml
├── .env.example
├── .gitignore
├── SPEC.md
└── README.md
```

## 11. Etapas de implementação

### Etapa 1 — Fundação

- Inicializar frontend e backend.
- Configurar PostgreSQL.
- Configurar Docker Compose.
- Configurar SQLAlchemy e Alembic.
- Implementar autenticação.
- Implementar layout e navegação.

### Etapa 2 — Organização

- Implementar gerenciamento de ideias.
- Implementar gerenciamento de projetos.
- Implementar conversão de ideias em projetos.
- Implementar dashboard.

### Etapa 3 — Especificação

- Implementar gerenciamento de módulos.
- Implementar gerenciamento de requisitos.
- Implementar critérios de aceitação.
- Implementar busca e filtros.
- Implementar documentação Markdown.
- Implementar renderização Mermaid.

### Etapa 4 — Exportação e entrega

- Implementar exportação de contexto.
- Implementar exportação individual de documentos.
- Revisar segurança.
- Implementar testes críticos.
- Documentar instalação e execução.
- Realizar deploy.

## 12. Critérios de conclusão do MVP

O MVP será considerado concluído quando for possível:

1. Autenticar-se na aplicação.
2. Registrar uma ideia.
3. Converter a ideia em projeto.
4. Definir objetivos e escopo.
5. Organizar módulos do software.
6. Cadastrar requisitos e critérios de aceitação.
7. Registrar documentação técnica.
8. Acompanhar o status dos requisitos.
9. Exportar a especificação em Markdown.
10. Utilizar a aplicação em um projeto real.

## 13. Follow-ups — Funcionalidades futuras

As funcionalidades desta seção não fazem parte do MVP e deverão ser avaliadas após a utilização prática da aplicação.

### Engenharia de software

- Histórias de usuário.
- Casos de uso estruturados.
- Dependências entre requisitos.
- Matriz de rastreabilidade.
- Versionamento de especificações.
- Histórico de alterações.
- Análise de impacto.
- Casos de teste vinculados a requisitos.
- ADRs estruturados.
- Modelagem visual de banco de dados.
- Editor visual de diagramas.
- Importação de especificações OpenAPI.

### Gestão de projetos

- Backlog de desenvolvimento.
- Kanban.
- Tarefas e subtarefas.
- Roadmap.
- Milestones.
- Releases.
- Registro de bugs.
- Estimativas de esforço.
- Controle de horas.
- Templates reutilizáveis de projetos.

### Gestão comercial

- Cadastro estruturado de clientes.
- Histórico de reuniões.
- Levantamento de necessidades.
- Orçamentos.
- Propostas comerciais.
- Contratos.
- Controle de pagamentos.
- Receitas e despesas.
- Custos de infraestrutura.
- Rentabilidade por projeto.

### Inteligência artificial

- Discovery assistido.
- Geração de requisitos a partir de anotações.
- Revisão de especificações.
- Identificação de ambiguidades.
- Detecção de requisitos conflitantes.
- Sugestão de arquitetura.
- Geração de diagramas.
- Geração de tarefas.
- Busca semântica na documentação.
- Integração com provedores de LLMs.
- Suporte a modelos locais.

### Integrações

- GitHub Issues.
- GitHub Projects.
- Sincronização com repositórios.
- Integração com ContextPack.
- Integração com agentes de desenvolvimento.
- Servidor MCP para consulta de especificações.
- Webhooks.
- API pública.
- Importação e exportação em JSON.

### Colaboração

- Múltiplos usuários.
- Workspaces independentes.
- Controle de permissões.
- Portal do cliente.
- Aprovação de requisitos.
- Comentários.
- Compartilhamento de especificações.
- Notificações.

## 14. Restrições de escopo

Durante o desenvolvimento do MVP, não deverão ser introduzidos:

- Microsserviços.
- Multi-tenancy.
- Kubernetes.
- Filas de processamento distribuído.
- Bancos de dados vetoriais.
- Dependências obrigatórias de inteligência artificial.
- Sistemas complexos de permissões.
- Integrações externas não essenciais.

Novas funcionalidades deverão ser registradas como follow-ups, evitando expansão prematura do escopo.

## 15. Princípios do produto

- **Spec-first:** especificar antes de implementar.
- **Developer-first:** priorizar a produtividade do desenvolvedor.
- **Single source of truth:** centralizar informações do projeto.
- **AI-ready:** disponibilizar contexto estruturado para agentes.
- **Simplicity-first:** evitar complexidade desnecessária.
- **Data ownership:** garantir controle e portabilidade dos dados.

O RushSpec deverá ser, antes de tudo, uma ferramenta útil para seu próprio desenvolvedor.
