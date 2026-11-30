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

![Proposta de valor — Moisés Oliveira Cardoso](../images/proposta-valor-moises.png)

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

Os fluxos abaixo foram desenhados a partir do site publicado ([acessamob.vercel.app](https://acessamob.vercel.app)).

**1. Entrada e cadastro**

![User flow parte 1: entrada e cadastro](../images/user-flow-1-entrada-e-cadastro.png)

Da página inicial, quem já tem conta entra com e-mail e senha. Quem ainda não tem cria a conta em 3 passos: no passo 1 escolhe o perfil (idoso, familiar ou cuidador), no passo 2 informa os dados de acesso e no passo 3 completa o que é específico de cada perfil. O idoso informa o apoio que usa para se locomover e recebe um código para a família. O familiar cadastra a pessoa cuidada, usa o código do idoso ou deixa para depois. O cuidador informa experiência, serviços, dias e horários. Todos terminam no Início.

**2. Navegação pelo menu lateral**

![User flow parte 2: navegação pelo menu lateral](../images/user-flow-2-navegacao.png)

O menu lateral fica disponível em todas as telas e se divide em três grupos: **Rotina** (Início, Agenda, Medicamentos e Tarefas), **Pessoa cuidada** (Linha do tempo e Perfil do idoso) e **Rede** (Cuidadores, Vincular idoso e Mensagens). No rodapé do menu ficam as opções de letra maior, modo escuro, conta e sair.

**3. Task flow: solicitar atendimento de um cuidador**

![Task flow: solicitar atendimento de um cuidador](../images/task-flow-solicitar-atendimento.png)

O familiar abre Cuidadores, busca e filtra os profissionais, abre o perfil de um cuidador e solicita o atendimento informando para quem é, o serviço, a data e o horário. O cuidador recebe o pedido nos avisos do Início e pode aceitar ou recusar; ao aceitar, a visita aparece no Início e na Agenda da família, e ele entra na rede de apoio da pessoa cuidada.

> Os fluxos da Etapa 2, feitos antes da implementação para o app mobile, continuam disponíveis em [user-flow-e-task-flow.pdf](../files/user-flow-e-task-flow.pdf) e nas imagens [entrada e perfis](../images/user-flow-1-entrada-e-perfis.png), [navegação do familiar](../images/user-flow-2-navegacao-familiar.png), [agendar um cuidador](../images/user-flow-3-agendar-cuidador.png) e [task flow](../images/task-flow.png).

### Design System

O site publicado usa o design system de `Codigo/design-system/`, descrito em [DESIGN.md](../../DESIGN.md). Ele substituiu, em novembro de 2026, o Design System da Etapa 2, mostrado mais abaixo.

![Design System do AcessaMob](../images/design-system.png)

O Design System completo está em [design-system.pdf](../files/design-system.pdf).

**Design system implementado**

| Uso                         | Cor       |
| --------------------------- | --------- |
| Ação (botões, links)        | `#16463D` |
| Item escolhido e destaques  | `#113C34` |
| Apoio (menta)               | `#E5ECE9` |
| Fundo                       | `#F3F6F4` |
| Texto                       | `#10221C` |

- **Tipografia:** Satoshi em títulos, interface e texto, com Gelasio itálico nas palavras de destaque dos títulos. Texto base de 17 px, títulos de 30 px (celular) a 38 px (computador).
- **Espaçamento:** múltiplos de 4 px; alvo de toque mínimo de 48 px.
- **Cantos:** 10 px nos campos, 14 px nos painéis, 22 px nos cartões e pílula nos botões.
- **Componentes:** botões em pílula (um cheio por tela), cards, cartão de destaque com a régua do dia, etiquetas de estado, campos e o menu (barra do topo e abas no celular, menu lateral em três grupos no computador).
- **Acessibilidade:** opções de letra maior e modo escuro em todas as telas.
- **Fontes e ferramentas:** Fontshare (Satoshi), Google Fonts (Gelasio), Figma, Visual Studio Code, React e CSS.

**Design System da Etapa 2**

![Design System da Etapa 2](../images/design-system-etapa-2.png)

O Design System completo da Etapa 2 está em [design-system-etapa-2.pdf](../files/design-system-etapa-2.pdf).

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

**Wireframes de baixa fidelidade (celular)**

As 12 principais telas do site publicado no celular, onde o AcessaMob é mais usado, para o perfil familiar: Entrar, Criar conta, Início, Agenda, Medicamentos, Cadastro de medicamentos, Tarefas da rede, Linha do tempo, Perfil do idoso, Cuidadores, Perfil do cuidador e Mensagens. O documento completo está em [wireframes-baixa-fidelidade.pdf](../files/wireframes-baixa-fidelidade.pdf).

![Wireframes de baixa fidelidade do AcessaMob (celular)](../images/wireframes-baixa-fidelidade.png)

**Wireframes da versão web (computador)**

Estrutura das telas do site publicado no computador, em baixa fidelidade, para o perfil familiar.

![Wireframes do AcessaMob (versão web)](../images/wireframes-site.png)

1. **Página inicial:** apresentação do AcessaMob, recursos (Remédios, Agenda, Tarefas e Cuidadores) e botões Entrar e Criar conta.
2. **Entrar:** login com e-mail e senha e atalho para criar conta.
3. **Criar conta:** cadastro em 3 passos; no primeiro, a pessoa escolhe se é idosa, familiar ou cuidadora.
4. **Início:** resumo dos cuidados do dia, atalhos para chamar ajuda e fazer uma nova anotação e a rede de apoio, com opção de convidar.
5. **Agenda:** compromissos da semana ou do mês, o dia escolhido e os próximos compromissos.
6. **Medicamentos:** doses do dia, com acesso ao cadastro de medicamentos.
7. **Cadastro de medicamentos:** nome, dosagem, forma, via de uso, vezes por dia, horários, dias da semana e observações.
8. **Tarefas:** tarefas em aberto, atrasadas e concluídas, lista de compras e quem está com cada tarefa.
9. **Linha do tempo:** o que foi feito com a pessoa cuidada, com filtros por tipo, resumo do dia e os últimos 7 dias.
10. **Perfil do idoso:** ficha com dados de saúde, mobilidade, rotina e contatos de emergência.
11. **Cuidadores:** busca, filtros por serviço e cards com avaliações, região e preço.
12. **Perfil do cuidador:** apresentação, especialidades e formação, com os botões Mandar mensagem, Solicitar atendimento e Avaliar.
13. **Solicitar atendimento:** para quem é, serviço, data, horário e mensagem opcional.
14. **Mensagens:** conversas com os cuidadores.

> As versões anteriores, feitas na Etapa 2 para o app mobile, continuam disponíveis: [wireframes de média fidelidade](../images/wireframes.jpeg) e [wireframes de baixa fidelidade (PDF)](../files/wireframes-baixa-fidelidade-etapa-2.pdf).

### Protótipo Interativo

Protótipo interativo desenvolvido no Figma para navegação e testes da interface do AcessaMob:

✅ [Protótipo Interativo (Figma)](https://www.figma.com/make/WdsVFt8bIG4L0QEj313VKZ/Prot%C3%B3tipo---TIAW-2)

---

[⬅ Anterior: Product Discovery](2_product_discovery.md) | [⬅ Voltar ao índice](../README.md) | [Próximo: Minimundo ➡](4_minimundo.md)
