[⬅ Voltar ao índice](../README.md)

# Product Design

Nesta etapa, os insights e validações obtidos no Product Discovery foram transformados em soluções tangíveis: a proposta de valor para cada persona, os requisitos e sua priorização, e o projeto de interface (fluxos, Design System, wireframes e protótipo interativo).

## Proposta de Valor

### Proposta para a Persona Leonor Martins (Cuidadora Principal)

![Proposta de valor — Leonor Martins](../images/proposta-valor-leonor.png)

- **Dores:** medo de contratar alguém despreparado; dificuldade de verificar a experiência dos cuidadores.
- **Tarefas:** organizar os cuidados e os medicamentos da mãe; encontrar cuidadores qualificados.
- **Ganhos:** encontrar ajuda confiável rapidamente; saber que a mãe está segura.
- **Produtos (Solução):** plataforma de cuidadores verificados; busca e filtragem de profissionais.
- **Analgésicos:** exibe o status de verificação; informa as qualificações.
- **Criadores de Ganhos:** facilita a localização de cuidadores adequados; apresenta avaliações de outras famílias.

### Proposta para a Persona Mariana Oliveira (Familiar / Decisora)

![Proposta de valor — Mariana Oliveira](../images/proposta-valor-mariana.png)

- **Dores:** medo de contratar alguém desconhecido; dificuldade em encontrar cuidadores disponíveis.
- **Tarefas:** encontrar um cuidador de confiança; conseguir ajuda durante a semana.
- **Ganhos:** encontrar cuidadores rapidamente; conhecer boas referências.
- **Produtos (Solução):** plataforma de cuidadores verificados; perfis com experiências e referências.
- **Analgésicos:** verifica as informações dos cuidadores; exibe referências.
- **Criadores de Ganhos:** encontra profissionais rapidamente; facilita a comparação.

### Proposta para a Persona Helena da Silva (Profissional de Saúde)

![Proposta de valor — Helena da Silva](../images/proposta-valor-helena.png)

- **Dores:** falta de comunicação; informações espalhadas; sobrecarga.
- **Tarefas:** acompanhar medicamentos e consultas; orientar familiares.
- **Ganhos:** facilitar a comunicação; economizar tempo; ter informações organizadas.
- **Produtos (Solução):** histórico digital do idoso; sistema de lembretes.
- **Analgésicos:** canal único de comunicação; organiza o histórico do idoso; oferece conteúdo educativo.
- **Criadores de Ganhos:** centraliza histórico e medicamentos; envia lembretes automáticos; gera alertas de risco.

### Proposta para a Persona Romell Carlos Miguel (Gestor Familiar)

![Proposta de valor — Romell Carlos Miguel](../images/proposta-valor-romell.png)

- **Dores:** sobrecarga emocional por cuidar sozinho; recusa do tio; falta de apoio dos irmãos.
- **Tarefas:** organizar o suporte médico e doméstico; conciliar a rotina de trabalho e família.
- **Ganhos:** mais tempo com a família; conseguir ajudar o tio.
- **Produtos (Solução):** plataforma de coordenação de cuidados; ferramentas de organização.
- **Analgésicos:** ferramentas para dividir tarefas; centralização de contatos; dicas de comunicação empática.
- **Criadores de Ganhos:** métodos de organização e administração de tarefas entre a família.

### Proposta para a Persona Márcia Oliveira Rezende (Pessoa com Mobilidade Reduzida)

![Proposta de valor — Márcia Oliveira Rezende](../images/proposta-valor-marcia.png)

- **Dores:** informações genéricas ou falsas sobre acessibilidade; aplicativos que exigem as duas mãos ou escondem recursos de acessibilidade; sensação de ser tolerada e não recebida.
- **Tarefas:** planejar a rotina com antecedência; resolver as coisas com autonomia.
- **Ganhos:** informação detalhada e confiável, vinda de outros usuários; contribuir com avaliações para ajudar outras pessoas.
- **Produtos (Solução):** interface acessível e simplificada para a pessoa assistida; avaliações detalhadas feitas por usuários.
- **Analgésicos:** navegação com poucas ações em destaque, alto contraste e áreas de toque ampliadas (WCAG 2.1); informações verificadas dos cuidadores.
- **Criadores de Ganhos:** mantém a autonomia da usuária no próprio cuidado; permite avaliar os atendimentos recebidos.

### Proposta para a Persona Moisés Oliveira Cardoso (Idoso)

![Proposta de valor do Moisés](../images/proposta-valor-moises.png)

- **Dores:** solidão; falta de familiares e amigos próximos; falta de profissionais.
- **Tarefas:** buscar companhia; encontrar ajuda para atividades difíceis.
- **Ganhos:** ter companhia; cuidar melhor da saúde; sentir-se seguro.
- **Produtos (Solução):** agendamento de cuidados; plataforma de conexão; comunicação direta.
- **Analgésicos:** reduz a solidão; facilita encontrar profissionais; diminui a insegurança.
- **Criadores de Ganhos:** permite encontrar um cuidador de confiança; proporciona companhia; garante segurança.

## Requisitos

Esta seção descreve os requisitos contemplados na solução, divididos em dois grupos: funcionais e não funcionais.

### Requisitos Funcionais

| **ID** | **Descrição**                                                                                   | **Prioridade** |
| ------ | ----------------------------------------------------------------------------------------------- | -------------- |
| RF001  | Permitir o cadastro e a criação de conta para idosos, familiares e cuidadores.                  | Essencial      |
| RF002  | Permitir cadastrar e exibir informações detalhadas, qualificações e experiência do cuidador.    | Essencial      |
| RF003  | Permitir pesquisar e filtrar cuidadores por localização, experiência, serviços e horários.      | Essencial      |
| RF004  | Permitir solicitar, agendar e confirmar o atendimento ou assistência de um cuidador.            | Essencial      |
| RF005  | Permitir consultar e publicar avaliações, notas e comentários sobre atendimentos.               | Essencial      |
| RF006  | Permitir criar, delegar e acompanhar tarefas de cuidado entre diferentes familiares.            | Desejável      |
| RF007  | Permitir o registro, a visualização e lembretes de consultas médicas, exames e visitas.         | Desejável      |
| RF008  | Permitir cadastrar medicamentos com dosagens e horários, e enviar notificações.                 | Desejável      |
| RF009  | Manter um histórico/diário rápido de anotações sobre o estado de saúde ou humor do idoso.       | Opcional       |
| RF010  | Permitir o cadastro e a exibição de produtos (como equipamentos ortopédicos).                   | Opcional       |

### Requisitos Não-Funcionais

| **ID**  | **Descrição**                                                                                                      | **Prioridade** |
| ------- | ------------------------------------------------------------------------------------------------------------------ | -------------- |
| RNF001  | Responsividade: o sistema deve ser compatível com diferentes dispositivos (computadores, tablets e celulares).     | Essencial      |
| RNF002  | Segurança: o sistema deve proteger dados pessoais e médicos com autenticação segura.                               | Essencial      |
| RNF003  | Usabilidade: interface clara e acessível, com navegação simples adaptada a idosos e familiares, seguindo a WCAG 2.1. | Essencial      |
| RNF004  | Desempenho: as páginas da aplicação devem carregar em até 3 segundos.                                              | Desejável      |
| RNF005  | Disponibilidade: o sistema e os serviços essenciais (alertas e agenda) devem estar disponíveis 24/7.               | Desejável      |

## Priorização de Requisitos

![Priorização de ideias](../images/priorizacao-ideias.png)

As ideias levantadas na etapa de Ideação foram distribuídas em quatro quadrantes:

- **Obrigatórios:**
  - Ideia 1: Cadastro de usuários e perfis verificados de cuidadores (RF001, RF002).
  - Ideia 6: Busca e filtragem avançada de cuidadores (RF003).
- **Importantes:**
  - Ideia 5: Agendamento direto e solicitação de assistência (RF004).
  - Ideia 4: Sistema de avaliações, depoimentos e referências (RF005).
- **Desejáveis:**
  - Ideia 7: Gestão e divisão de tarefas entre familiares (RF006).
  - Ideia 2: Agenda integrada de compromissos e lembretes de medicação (RF007, RF008).
- **Opcionais:**
  - Ideia 3: Registro de ocorrências diárias e catálogo de produtos/equipamentos (RF009, RF010).

Na tabela de requisitos, as ideias obrigatórias e importantes correspondem à prioridade **Essencial**, as desejáveis à prioridade **Desejável** e as opcionais à prioridade **Opcional**.

## Projeto de Interface

Artefatos relacionados à interface e à interação do usuário na proposta de solução.

### User Flow

Os diagramas completos estão no documento [Task flow e user flow (PDF)](../files/user-flow-e-task-flow.pdf).

**1. Task Flow: Agendar um cuidador**

![Task flow: agendar um cuidador](../images/task-flow.png)

Abrir o app ➔ Tocar em Cuidadores ➔ Buscar cuidador ➔ Abrir o perfil ➔ Escolher data e hora ➔ Escolher o serviço ➔ Revisar e confirmar ➔ Atendimento aparece na agenda.

**2. User Flow: Onboarding e seleção de perfil**

![User flow parte 1: entrada e perfis](../images/user-flow-1-entrada-e-perfis.png)

- **Novo usuário:** Criar conta ➔ Etapa 1 (dados) ➔ Etapa 2 (como se movimenta?) ➔ Etapas 3 e 4 (preferências) ➔ Seleção de perfil (Idoso ou Familiar/Cuidador).
- **Perfil Idoso:** tela "Hoje simplificado", com 3 ações e sem menu (marcar remédio, ver próxima visita).
- **Perfil Familiar:** tela "Hoje completo", com 5 abas de navegação.

**3. User Flow: Navegação do familiar (5 abas)**

![User flow parte 2: navegação do familiar](../images/user-flow-2-navegacao-familiar.png)

| Aba        | Conteúdo                                                        |
| ---------- | --------------------------------------------------------------- |
| Hoje       | Resumo do dia (humor e próximos compromissos) e medicamentos (estoque e adesão) |
| Agenda     | Calendário mensal e compromissos do dia escolhido (consultas e visitas) |
| Cuidadores | Busca por nome ou serviço, perfil e agendamento                  |
| Tarefas    | Tarefas da rede de apoio e lista de compras                      |
| Diário     | Registro rápido (humor e recusas) e resumo semanal               |

**4. User Flow: Agendar um cuidador**

![User flow parte 3: agendar um cuidador](../images/user-flow-3-agendar-cuidador.png)

Da aba Cuidadores até o atendimento aparecer na agenda, com os desvios quando nenhum cuidador é encontrado ou quando não há horário disponível.

### Design System

![Design System](../images/design-system.png)

O Design System completo está em [design-system.pdf](../files/design-system.pdf).

**Paleta de cores**

| Uso        | Cor       |
| ---------- | --------- |
| Background | `#DDE5E9` |
| Primary    | `#406399` |
| Secondary  | `#CAD6EF` |
| Accent     | `#406399` |
| Text       | `#050315` |

**Tipografia**

| Elemento             | Fonte | Tamanho |
| -------------------- | ----- | ------- |
| Título (H1/H2)       | Lora  | 40px    |
| Subtítulo (H3)       | Inter | 27px    |
| Corpo de texto       | Inter | 24px    |

Os tamanhos de fonte maiores que o usual foram escolhidos para facilitar a leitura por pessoas idosas.

**Escala de espaçamento:** 4px, 8px, 16px, 24px, 32px e 48px.

**Componentes visuais:** padronização de botões principais, cards, logo e menu de navegação.

**Ferramentas utilizadas:** Realtime Colors, Canva, Google Fonts e Figma.

### Wireframes

Estes são os protótipos das telas do sistema. A versão de baixa fidelidade está em [wireframes-baixa-fidelidade.pdf](../files/wireframes-baixa-fidelidade.pdf).

![Wireframes do RedeCuidado (AcessaMob)](../images/wireframes.jpeg)

A imagem acima reúne os wireframes de média fidelidade das telas do aplicativo, os fluxos principais e o mapa de navegação. Cada tela é descrita a seguir.

##### Onboarding e Cadastro

Sequência inicial de cadastro, coleta do nível de mobilidade e das preferências de uso para personalizar a plataforma.

##### Tela Hoje (Familiar e Idoso)

Painel do dia a dia. Para o idoso, botões acessíveis e alertas grandes de medicação. Para o familiar, resumo e acessos rápidos do dia.

##### Buscar Cuidadores

Campo de pesquisa, filtros e lista de cards com os profissionais, contendo foto, avaliação e botão de acesso direto ao perfil.

##### Perfil e Agendamento

Visão detalhada do profissional, com biografia e o passo a passo da marcação (data, horário, serviço e confirmação).

##### Agenda Integrada

Calendário mensal com todas as consultas, visitas do cuidador e exames.

##### Medicamentos

Lista de remédios com dosagem, horários e histórico de adesão.

##### Tarefas da Rede

Organização e delegação de afazeres entre os familiares (por exemplo, compras e caronas para o médico).

##### Diário de Cuidado

Registro de aferições, humor ou ocorrências, gerando um histórico organizado para toda a rede de apoio.

### Protótipo Interativo

Protótipo interativo desenvolvido no Figma para navegação e testes da interface do AcessaMob:

✅ [Protótipo Interativo (Figma)](https://www.figma.com/make/WdsVFt8bIG4L0QEj313VKZ/Prot%C3%B3tipo---TIAW-2)

---

[⬅ Anterior: Product Discovery](2_product_discovery.md) | [⬅ Voltar ao índice](../README.md) | [Próximo: Minimundo ➡](4_minimundo.md)
