# RushSpec

O RushSpec é uma aplicação web privada para desenvolvedores que precisam transformar ideias e necessidades de clientes em especificações de software. O projeto nasce para o uso pessoal de um desenvolvedor freelancer e reúne projetos próprios e comerciais no mesmo espaço.

## Por que o RushSpec existe

Durante o início de um projeto, objetivos, regras de negócio e decisões técnicas costumam ficar espalhados entre anotações, conversas e repositórios. Quando chega a hora de implementar ou retomar o trabalho, é preciso reconstruir o contexto e descobrir quais decisões ainda valem.

O RushSpec concentra essas informações em um espaço por projeto. O escopo ajuda a definir o que será entregue, os requisitos registram o comportamento esperado e seus critérios de aceitação, e a documentação guarda decisões e detalhes técnicos. Cada requisito tem seu próprio identificador e status, o que facilita referenciá-lo e acompanhar sua implementação.

## Como funciona

1. **Registre uma ideia.** Descreva o problema, o público e a solução proposta. Quando houver uma decisão de seguir adiante, converta a ideia em projeto e mantenha o vínculo com o registro original. Também é possível começar com um projeto diretamente.
2. **Delimite o projeto.** Defina o objetivo, o escopo e o que fica fora dele. Organize as áreas do software em módulos quando essa divisão fizer sentido.
3. **Especifique o comportamento.** Cadastre requisitos funcionais, requisitos não funcionais e regras de negócio. Defina prioridades e critérios de aceitação e acompanhe o status de implementação.
4. **Registre decisões e detalhes técnicos.** Use Markdown para documentar arquitetura, modelagem e APIs, com suporte a diagramas Mermaid.
5. **Leve o contexto com você.** Escolha as seções e exporte um `CONTEXT.md` para consulta, para versionar no repositório do projeto ou para dar contexto a um agente de desenvolvimento.

## Princípios do produto

- **Especificar antes de implementar.** Objetivos, requisitos e critérios de aceitação orientam o trabalho desde o início.
- **Estruturar o que precisa ser acompanhado.** Projetos, módulos e requisitos têm campos próprios. Markdown dá espaço para registrar decisões e detalhes em texto livre.
- **Manter uma referência central.** A especificação é mantida no projeto, e o arquivo exportado reflete os dados cadastrados no momento da geração.
- **Dar controle sobre os dados.** O MVP é de uso individual, com acesso autenticado, execução local prevista via Docker Compose e exportação em Markdown. A geração do contexto é determinística e funciona sem serviços de IA.

O primeiro marco de uso é especificar um projeto real no RushSpec e exportar seu contexto para orientar a implementação. A sequência de entregas e os critérios de aceite estão no [plano do MVP](FIRST-PLAN.md).
