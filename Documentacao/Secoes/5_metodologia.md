[⬅ Voltar ao índice](../README.md)

# Metodologia

A metodologia adotada pelo grupo combina as abordagens de **Design Thinking** (para descoberta e ideação, com foco na experiência do usuário) e do framework **Scrum** (para o gerenciamento ágil e o desenvolvimento iterativo da solução). O controle de versão, o gerenciamento de tarefas e a documentação do projeto foram centralizados no GitHub.

## Relação de Ambientes e Ferramentas

| Ambiente / Função                 | Ferramenta              | Justificativa                                                                                                                    |
| --------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Editor de Código                  | Visual Studio Code      | Integração com Git, suporte a Markdown e grande ecossistema de extensões.                                                        |
| Controle de Versão e Repositório  | GitHub                  | Centralização do código-fonte, histórico de commits, versionamento da documentação e rastreabilidade de alterações.             |
| Gerenciamento de Projeto (Kanban) | GitHub Projects         | Acompanhamento visual do fluxo de trabalho por meio do quadro Kanban e gestão do backlog das Sprints.                            |
| Comunicação e Alinhamento         | WhatsApp / Google Meet  | WhatsApp para comunicação assíncrona diária; Google Meet para reuniões síncronas de alinhamento e Sprint Reviews.                |
| Design Thinking                   | Miro                    | Matriz CSD, Mapa de Stakeholders, roteiros de entrevista, Personas, Mapas de Empatia, Propostas de Valor e priorização de ideias. |
| Wireframes e Protótipo            | Figma                   | Fluxos de usuário, wireframes, Design System e protótipo interativo do aplicativo.                                               |
| Banco de Dados                    | MongoDB Atlas           | Banco de dados em nuvem compartilhado por todas as APIs do sistema.                                                              |
| Hospedagem                        | Vercel / Render         | Vercel para o site (todas as telas num endereço só) e Render para as APIs, que rodam juntas no servidor único.                   |
| Produção de Documentos            | Markdown / VS Code      | Padronização dos arquivos de documentação, permitindo versionamento direto no repositório.                                       |

## Gerenciamento do Projeto

### Organização da equipe

O grupo não definiu papéis fixos de Scrum Master e Product Owner. A equipe trabalhou de forma auto-organizada: as decisões de priorização e escopo foram tomadas em conjunto nas reuniões de alinhamento, e as responsabilidades de facilitação e acompanhamento de prazos foram compartilhadas entre os integrantes.

Na etapa de desenvolvimento, cada integrante ficou responsável por um ou mais módulos (telas) da aplicação, com sua respectiva API. Na integração, as pastas passaram a ter o nome da tela:

| Módulo                                   | Pasta em `Codigo/`                                       |
| ---------------------------------------- | -------------------------------------------------------- |
| Página inicial pública                   | `pagina-inicial/`                                        |
| Boas-vindas, login e cadastro            | `boas-vindas/`                                           |
| Início (cuidados do dia)                 | `inicio/` (API em `inicio/server/`)                      |
| Agenda                                   | `agenda/` (API em `agenda/server/`)                      |
| Cadastro de medicamentos                 | `cadastro-medicamentos/` (API em `cadastro-medicamentos/server/`) |
| Medicamentos (lista do dia)              | `medicamentos/` (API em `servidor.js`)                   |
| Tarefas da rede de apoio                 | `tarefas/` (API em `tarefas/server/`)                    |
| Cuidadores e mensagens                   | `cuidadores/` (API em `servidor.js`)                     |
| Perfil do idoso e Linha do tempo         | `perfil-linha-do-tempo/` (`frontend/` e `backend/`)      |

O que é comum a todas as telas fica em `design-system/` (visual, menu e navegação) e `auth/` (login e permissões).

### Processo de Design Thinking

O projeto seguiu o fluxo do Design Thinking dividido nas etapas de:

1. **Imersão e Empatia:** entrevistas em campo e remotas com familiares, cuidadores e empresas da área para entender as dores reais do cuidado informal.
2. **Definição:** construção da Matriz CSD, Mapa de Stakeholders, Personas e Mapas de Empatia para delimitar o problema e o público-alvo.
3. **Ideação:** mapeamento da Proposta de Valor, levantamento de requisitos e priorização de funcionalidades centradas na transparência e na segurança.
4. **Prototipagem:** construção dos fluxos de tarefas (Task/User Flows), dos wireframes e do protótipo interativo para validar a arquitetura de informação das telas do sistema.

### Estrutura do Kanban (GitHub Projects)

A gestão visual de tarefas é conduzida no GitHub Projects, em um quadro Kanban com as seguintes colunas:

- **Product Backlog:** todas as funcionalidades, requisitos e tarefas de documentação a serem desenvolvidas ao longo do projeto.
- **To Do (A Fazer):** tarefas priorizadas para a Sprint corrente que aguardam início.
- **In Progress (Em Andamento):** tarefas em desenvolvimento pelos integrantes.
- **In Review / Test (Em Revisão):** artefatos, documentos ou códigos concluídos aguardando revisão do grupo.
- **Done (Concluído):** tarefas finalizadas e integradas ao repositório principal.

![Quadro Kanban do projeto no GitHub Projects](../images/kanban.png)

O quadro pode ser acessado em [KanBan - AcessaMob](https://github.com/orgs/ICEI-PUC-Minas-PMGES-TI/projects/796).

### Gestão de configuração

O código e a documentação ficam no mesmo repositório. Cada integrante desenvolve em uma branch própria e integra o trabalho na branch `main` por meio de merge após revisão do grupo.

---

[⬅ Anterior: Minimundo](4_minimundo.md) | [⬅ Voltar ao índice](../README.md) | [Próximo: Solução Implementada ➡](6_solucao_implementada.md)
