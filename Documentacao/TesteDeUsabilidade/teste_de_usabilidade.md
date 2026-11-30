[⬅ Voltar ao índice](../README.md)

# Relatório de Teste de Usabilidade

**Nome do Sistema:** AcessaMob — módulo "Tarefas da rede" ([acessamob.vercel.app/tarefas](https://acessamob.vercel.app/tarefas/))

**Versão Avaliada:** Versão publicada na Vercel (MVP funcional), inspecionada em 23/11/2026

**Equipe Responsável:**

- Guilherme Valadares (Moderador das sessões P1–P3 / Observador nas demais)
- Guilherme Meireles (Moderador das sessões P4–P5 / Observador nas demais)
- Thiago Guerra (Moderador das sessões P6–P8 / Observador nas demais)
- Lucas Dias (Moderador das sessões P9–P10 / Relator e Analista de Dados)
- Daniell (Moderador das sessões P11–P13 / Observador nas demais)

**Data de Realização:** 23/11/2026

## 1. Visão Geral do Sistema e Objetivos do Teste

- **Propósito do Sistema:** O AcessaMob é uma aplicação web responsiva para famílias e cuidadores que dividem o cuidado de um idoso. O módulo "Tarefas da rede" organiza as tarefas do cuidado (consultas, compras, medicamentos e outras) em três status (A fazer, Em andamento e Concluído), com responsável, prazo, lembretes, lista de compras integrada e um painel de "Divisão do cuidado" que mostra quanto cada pessoa assumiu.
- **Objetivos da Avaliação:** Verificar se familiares e cuidadores com diferentes níveis de familiaridade digital conseguem, de forma autônoma, (1) identificar tarefas atrasadas, (2) criar uma tarefa de compra para outro membro da rede, (3) registrar uma compra realizada e (4) corrigir o prazo de uma tarefa existente. Também foi comparado o uso em celular e em notebook.

## 2. Perfil dos Participantes e Ambiente de Teste

### 2.1. Perfil dos Participantes

O público-alvo são pessoas que participam do cuidado de um idoso: familiares, cuidadores profissionais e profissionais de saúde, com idades e níveis de familiaridade digital variados. Foram definidas 13 personas (5 com familiaridade alta, 4 média e 4 baixa), 7 usando celular e 6 usando notebook, distribuídas entre os cinco integrantes da equipe.

| ID      | Idade | Ocupação / Área                                 | Familiaridade com Tecnologia (Baixa/Média/Alta) | Experiência com sistemas similares? | Dispositivo | Entrevistador       |
| :------ | :---- | :---------------------------------------------- | :---------------------------------------------- | :---------------------------------- | :---------- | :------------------ |
| **P1**  | 52    | Técnica de enfermagem                           | Média                                           | Sim (escalas no WhatsApp)           | Celular     | Guilherme Valadares |
| **P2**  | 23    | Estudante de Direito                            | Alta                                            | Sim (Trello)                        | Notebook    | Guilherme Valadares |
| **P3**  | 67    | Aposentado (ex-comerciante)                     | Baixa                                           | Não                                 | Celular     | Guilherme Valadares |
| **P4**  | 34    | Analista administrativo                         | Alta                                            | Sim (Todoist)                       | Notebook    | Guilherme Meireles  |
| **P5**  | 58    | Dona de casa, ajuda a cuidar da mãe             | Baixa                                           | Não                                 | Celular     | Guilherme Meireles  |
| **P6**  | 19    | Estudante de Engenharia                         | Alta                                            | Sim (Notion)                        | Notebook    | Thiago Guerra       |
| **P7**  | 63    | Cuidadora de idosos                             | Baixa                                           | Não                                 | Celular     | Thiago Guerra       |
| **P8**  | 38    | Enfermeiro                                      | Média                                           | Sim (prontuário eletrônico)         | Notebook    | Thiago Guerra       |
| **P9**  | 26    | Designer gráfica                                | Alta                                            | Sim (Trello)                        | Notebook    | Lucas Dias          |
| **P10** | 71    | Aposentada (ex-professora)                      | Baixa                                           | Não                                 | Celular     | Lucas Dias          |
| **P11** | 33    | Auxiliar de farmácia                            | Média                                           | Não                                 | Celular     | Daniell             |
| **P12** | 44    | Bancário, divide o cuidado do pai com os irmãos | Média                                           | Sim (grupo da família no WhatsApp)  | Notebook    | Daniell             |
| **P13** | 21    | Estudante de Psicologia                         | Alta                                            | Sim (Google Tasks)                  | Celular     | Daniell             |

### 2.2. Ambiente e Ferramentas Utilizadas

- **Dispositivo / Sistema Operacional:** Notebook com Windows 11 (tela de 15,6", resolução 1920x1080, mouse externo) e smartphone Android (tela de 6,5"). No celular, a página foi aberta direto no navegador do aparelho.
- **Navegador / Plataforma:** Google Chrome (versão atual) em aba anônima, com a base de dados de demonstração reiniciada antes de cada sessão.
- **Ferramentas de Apoio:** Roteiro impresso com os cenários, cronômetro do celular, ficha de observação (status, tempo, erros e falas) e Google Forms (aplicação do questionário SUS pós-teste).

## 3. Protocolo e Cenários de Tarefas

Cada sessão durou de 20 a 30 minutos: apresentação (_"estamos testando o sistema, não você"_), protocolo _Think Aloud_, quatro tarefas entregues uma de cada vez e cronometradas (limite de 3 minutos), questionário SUS e conversa final. O moderador só intervinha se o participante pedisse ajuda ou ficasse parado por mais de 1 minuto (registrado como SA). Antes do teste, os participantes foram informados de que estavam ajudando a cuidar do Seu Antônio, junto com Carla (familiar) e Ana (cuidadora).

- **Tarefa 1 (T1) - Identificação de Tarefas Atrasadas:**
  - _Cenário:_ "Você chegou para ajudar no cuidado do Seu Antônio e quer saber o que ficou para trás. Descubra quais tarefas dele estão atrasadas e quem é o responsável por cada uma."
  - _Critério de Sucesso:_ O participante cita as três tarefas atrasadas, incluindo "Buscar Losartana na farmácia popular", que fica na aba Em andamento, e o responsável de cada uma.

- **Tarefa 2 (T2) - Criação de Tarefa de Compra para Outra Pessoa:**
  - _Cenário:_ "O Seu Antônio está sem pomada para assaduras. Peça para a Ana comprar até sexta-feira às 18h, e deixe a pomada anotada na lista de compras."
  - _Critério de Sucesso:_ A tarefa é salva na categoria Compra, com o item "pomada" adicionado, a Ana como responsável e o prazo correto.

- **Tarefa 3 (T3) - Registro de Compra Realizada:**
  - _Cenário:_ "Você acabou de comprar as fraldas e os outros itens de higiene que estavam pendentes. Avise a rede de que essa compra já foi feita."
  - _Critério de Sucesso:_ A tarefa "Comprar fraldas e itens de higiene" passa para Concluído, seja pelo botão "Concluir" do card ou pelo botão "Marcar como comprado" da lista de compras.

- **Tarefa 4 (T4) - Correção do Prazo de uma Tarefa:**
  - _Cenário:_ "A consulta de cardiologia do Seu Antônio foi remarcada para 28/11 às 14h. Atualize essa informação para que a Ana não vá no dia errado."
  - _Critério de Sucesso:_ A tarefa "Acompanhar consulta de cardiologia" passa a mostrar o prazo 28/11 · 14:00, sem deixar uma tarefa duplicada com a data antiga.

## 4. Resultados Quantitativos

### 4.1. Taxa de Sucesso e Tempo de Execução

**Legenda:** **S** = Sucesso sem ajuda | **SA** = Sucesso com Ajuda | **F** = Falha (não concluiu, desistiu ou atingiu o limite de 3 min)

| Participante                | T1 (Status / Tempo)               | T2 (Status / Tempo)               | T3 (Status / Tempo)               | T4 (Status / Tempo)           | Total de Erros / Cliques Errados |
| :-------------------------- | :-------------------------------- | :-------------------------------- | :-------------------------------- | :---------------------------- | :------------------------------- |
| **P1**                      | SA / 02m05s                       | S / 02m30s                        | S / 00m48s                        | F / 03m00s                    | 5                                |
| **P2**                      | S / 00m38s                        | S / 01m35s                        | S / 00m22s                        | F / 01m52s                    | 2                                |
| **P3**                      | F / 03m00s                        | SA / 02m58s                       | F / 02m20s                        | F / 03m00s                    | 11                               |
| **P4**                      | S / 00m44s                        | S / 01m42s                        | S / 00m25s                        | F / 01m36s                    | 2                                |
| **P5**                      | F / 02m45s                        | F / 03m00s                        | SA / 01m58s                       | F / 03m00s                    | 10                               |
| **P6**                      | S / 00m29s                        | S / 01m24s                        | S / 00m19s                        | F / 01m28s                    | 1                                |
| **P7**                      | F / 02m52s                        | SA / 02m56s                       | SA / 02m06s                       | F / 03m00s                    | 10                               |
| **P8**                      | S / 01m06s                        | S / 02m08s                        | S / 00m31s                        | F / 02m20s                    | 3                                |
| **P9**                      | S / 00m35s                        | S / 01m29s                        | S / 00m24s                        | F / 01m44s                    | 2                                |
| **P10**                     | F / 03m00s                        | F / 03m00s                        | F / 02m12s                        | F / 03m00s                    | 12                               |
| **P11**                     | S / 01m23s                        | S / 02m26s                        | F / 01m28s                        | F / 02m45s                    | 5                                |
| **P12**                     | S / 01m02s                        | SA / 02m38s                       | S / 00m34s                        | F / 02m17s                    | 4                                |
| **P13**                     | S / 00m41s                        | S / 01m52s                        | S / 00m28s                        | F / 01m49s                    | 2                                |
| **Média / Taxa de Sucesso** | **62% S (69% c/ ajuda) / 01m34s** | **62% S (85% c/ ajuda) / 02m17s** | **62% S (77% c/ ajuda) / 01m04s** | **0% S (0% c/ ajuda) / 02m22s** | **5,31 erros/usuário**         |

**Recorte por perfil (média de cada grupo):**

| Grupo               | Qtd | SUS médio | Erros/usuário | Sucesso s/ ajuda |
| :------------------ | :-- | :-------- | :------------ | :--------------- |
| Familiaridade Alta  | 5   | 83,0      | 1,8           | 75%              |
| Familiaridade Média | 4   | 73,1      | 4,3           | 56%              |
| Familiaridade Baixa | 4   | 40,6      | 10,8          | 0%               |
| Notebook            | 6   | 80,8      | 2,3           | 71%              |
| Celular             | 7   | 55,0      | 7,9           | 25%              |

**Leitura dos números:** a T4 teve 0% de sucesso porque a interface não oferece forma de editar uma tarefa (ver **PROB-01**). Sem ela, a taxa geral de sucesso sem ajuda nas outras três tarefas fica em torno de 62%. A diferença entre perfis é grande: usuários com baixa familiaridade cometeram cerca de 6 vezes mais erros que os de familiaridade alta, e o uso no celular teve SUS cerca de 26 pontos menor que no notebook.

### 4.2. Avaliação de Satisfação (Questionário SUS - _System Usability Scale_)

_(Referência: Abaixo de 50 = Inaceitável; 50–68 = Marginal; Acima de 68 = Aceitável; Acima de 80 = Excelente)._

_Cálculo: itens ímpares = resposta − 1; itens pares = 5 − resposta; soma × 2,5._

| Participante      | P1   | P2   | P3   | P4   | P5   | P6   | P7   | P8   | P9   | P10  | P11  | P12  | P13  | **Média Geral SUS**  |
| :---------------- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :------------------- |
| **Familiaridade** | Média | Alta | Baixa | Alta | Baixa | Alta | Baixa | Média | Alta | Baixa | Média | Média | Alta | —                  |
| **Dispositivo**   | Celular | Notebook | Celular | Notebook | Celular | Notebook | Celular | Notebook | Notebook | Celular | Celular | Notebook | Celular | — |
| **Pontuação SUS** | 72,5 | 82,5 | 42,5 | 80,0 | 42,5 | 90,0 | 50,0 | 75,0 | 82,5 | 27,5 | 70,0 | 75,0 | 80,0 | **66,9 (Marginal)**  |

## 5. Resultados Qualitativos e Observações

- **Pontos Positivos (O que funcionou bem):**
  - **Validação clara do formulário (T2):** ao tentar salvar sem título ou sem prazo, aparecem mensagens diretas (_"Informe o título da tarefa."_, _"Informe a data e a hora do prazo."_). Nenhum participante ficou sem entender o que faltava.
  - **Selo "Atrasada" em vermelho (T1):** P2, P4, P6 e P9 identificaram as tarefas atrasadas da aba A fazer em menos de 10 segundos. P8 comentou: _"o vermelho já chama atenção, não tem como passar batido"_.
  - **Painel "Divisão do cuidado":** 8 dos 13 participantes comentaram espontaneamente a barra que mostra quanto cada pessoa assumiu. P12, que divide o cuidado do pai com os irmãos, disse: _"isso aqui acabaria com muita discussão lá em casa"_.
  - **Recursos de acessibilidade:** P3 e P10 encontraram e ativaram a opção "Letra maior" no menu lateral e disseram que a leitura ficou mais confortável.

- **Dificuldades e Pontos de Atrito:**
  - **Não existe opção de editar ou excluir (T4):** foi o maior gargalo do teste. Os 13 participantes expandiram o card da consulta e encontraram apenas "Iniciar" e "Concluir". Cinco tentaram contornar o problema criando uma tarefa nova com a data correta, o que deixou duas tarefas de cardiologia na lista, uma delas com a data errada. P6 disse: _"Eu procuraria um lápis aqui. Se não tem, eu crio de novo, mas aí fica duplicado."_ P10 desistiu: _"Acho que só quem criou consegue mudar."_
  - **Atrasos espalhados entre abas (T1):** a tarefa "Buscar Losartana", que está atrasada, fica na aba Em andamento. Cinco participantes informaram só as duas atrasadas da aba A fazer e consideraram a tarefa terminada. P1 disse: _"Achei que 'Em andamento' era coisa que alguém já estava resolvendo, não pensei que podia estar atrasado."_
  - **Categoria "Consulta" já vem marcada (T2):** o formulário abre com "Consulta" selecionada, e o campo "Itens da compra" só aparece quando o usuário troca para "Compra". Quatro participantes salvaram a tarefa como "Consulta", sem o item, porque escreveram "pomada" só no título ou nas observações. P5 perguntou: _"Onde eu ponho o que é pra comprar?"_
  - **Responsável sugerido já preenchido (T2):** o campo vem com "Carla (Familiar) · sugerido". P12 não percebeu que precisava trocar para Ana: _"Pensei que esse 'sugerido' fosse o sistema escolhendo sozinho e que estava certo."_
  - **Ações escondidas no card fechado e confusão entre "Iniciar" e "Concluir" (T3):** os botões só aparecem depois de clicar na pequena seta (`⌄`) do card. P3, P5, P7 e P10 demoraram a descobrir isso. P3 e P10 clicaram em "Iniciar" achando que era "confirmar", e a tarefa foi para Em andamento em vez de Concluído.
  - **Marcar o item na lista não salva nada (T3):** P11 marcou a caixinha "Fralda geriátrica" na Lista de compras e achou que tinha terminado, sem clicar em "Marcar como comprado". P1 hesitou: _"Esse botão marca tudo ou só o que eu marquei?"_
  - **Layout no celular (todas as tarefas):** em telas de 375 px, o rótulo da aba "Em andamento" quebra em duas linhas e o número fica separado do nome. O botão flutuante "Nova tarefa" cobre o prazo do segundo card da lista. P7 tocou no botão sem querer duas vezes ao tentar abrir o card.
  - **Feedback curto após criar a tarefa (T2):** a mensagem "Tarefa criada" some em poucos segundos e a nova tarefa vai para o fim da lista. P3, P5 e P10 rolaram a tela procurando a tarefa e P10 chegou a criá-la duas vezes.

## 6. Diagnóstico de Problemas e Plano de Melhorias

**Escala de Severidade:** **1** - Cosmético | **2** - Menor | **3** - Maior | **4** - Catastrófico

| ID          | Descrição do Problema                                                                                                                                                                                                                                                                  | Tarefa(s) Afetada(s) | Usuários Afetados               | Severidade (1 a 4) | Recomendação de Melhoria (Redesign)                                                                                                                                                                                                                  |
| :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------- | :------------------------------ | :----------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **PROB-01** | **Ausência de edição e exclusão de tarefas:** o card expandido só oferece "Iniciar"/"Concluir" (ou "Voltar para A fazer"/"Reabrir"). Não há como corrigir prazo, responsável ou itens, nem remover uma tarefa criada por engano, e as tentativas de contorno geram duplicatas com dados errados. | T4                   | Todos (P1–P13)                  | 4 (Catastrófico)   | Adicionar ao card expandido os botões **"Editar"** (abre o mesmo formulário de "Nova tarefa" já preenchido) e **"Excluir"** (com confirmação _"Excluir a tarefa X? A rede deixará de vê-la."_). Implementar as rotas PATCH completas e DELETE em `/srv/tarefas/tarefas-rede/:id`. |
| **PROB-02** | **Categoria pré-selecionada e campo de itens condicional:** o formulário abre com "Consulta" marcada, e "Itens da compra" só aparece ao escolher "Compra". Por isso, tarefas de compra são salvas sem itens e não alimentam a lista de compras.                                          | T2                   | P3, P5, P7, P10                 | 3 (Maior)          | Abrir o formulário sem categoria marcada e torná-la obrigatória (_"Escolha o tipo da tarefa"_). Mostrar a categoria antes do título. Quando o título tiver palavras como "comprar", sugerir a categoria Compra.                                      |
| **PROB-03** | **Tarefas atrasadas fragmentadas entre abas:** o selo "Atrasada" só aparece dentro de cada aba, e a contagem do cabeçalho ("3 tarefas em aberto") não diz quantas estão atrasadas. As tarefas atrasadas em Em andamento passam despercebidas.                                            | T1                   | P1, P3, P5, P7, P10             | 3 (Maior)          | Adicionar abaixo do título um alerta-resumo (**"! 3 tarefas atrasadas — ver todas"**) que filtre as atrasadas de todos os status. Mostrar um ponto vermelho com a quantidade de atrasadas na própria aba (ex.: _Em andamento 1 · 1 atrasada_).        |
| **PROB-04** | **Ações escondidas no card fechado e rótulo "Iniciar" ambíguo:** os botões só aparecem após clicar na seta `⌄`, de baixa visibilidade. "Iniciar" ao lado de "Concluir" foi entendido como "confirmar".                                                                                  | T3, T4               | P3, P5, P7, P10                 | 3 (Maior)          | Mostrar o botão principal (**"Concluir"**) no card fechado, sem precisar expandir. Tornar o card inteiro clicável para abrir os detalhes. Renomear "Iniciar" para **"Estou fazendo"** e usar estilo secundário bem diferente.                        |
| **PROB-05** | **Responsável sugerido parece já decidido:** o select vem com "Carla · sugerido" preenchido, e o usuário não percebe que deve escolher outra pessoa.                                                                                                                                    | T2                   | P12                             | 2 (Menor)          | Deixar o campo vazio com o texto _"Quem vai fazer?"_ e mostrar a sugestão como um botão de atalho ao lado (_"Sugestão: Carla, que tem menos tarefas — usar"_).                                                                                      |
| **PROB-06** | **Caixas da lista de compras não salvam sozinhas:** marcar o item não altera nada até clicar em "Marcar como comprado", e não fica claro se o botão vale para todos os itens ou só para os marcados.                                                                                     | T3                   | P1, P11                         | 2 (Menor)          | Salvar cada item ao marcar a caixa, com o total "Falta comprar" sendo atualizado na hora. Renomear o botão para **"Concluir compra (2 de 3 itens)"** e pedir confirmação quando houver itens não marcados.                                          |
| **PROB-07** | **Problemas de layout no celular:** a aba "Em andamento" quebra em duas linhas com o contador separado, e o botão flutuante "Nova tarefa" cobre o conteúdo dos cards.                                                                                                                    | T1, T3               | P3, P5, P7, P10 (4 de 7 no celular) | 2 (Menor)      | Usar nas abas os rótulos curtos **"A fazer / Fazendo / Feito"** ou abas com rolagem horizontal. Adicionar ao final da lista um `padding-bottom` igual à altura do botão flutuante (cerca de 88 px) e trocá-lo por um ícone "+" circular no celular. |
| **PROB-08** | **Feedback breve e nova tarefa no fim da lista:** o aviso "Tarefa criada" some em poucos segundos e a tarefa nova vai para o final, o que levou a criações duplicadas.                                                                                                                  | T2                   | P3, P5, P10                     | 1 (Cosmético)      | Deixar o aviso por pelo menos 5 segundos com o botão **"Ver tarefa"**, rolar a lista até a tarefa criada e destacá-la por 2 segundos. Ordenar a lista por prazo.                                                                                    |

## 7. Conclusão da Equipe

O módulo de Tarefas do **AcessaMob** obteve média SUS de **66,9**, na faixa marginal, logo abaixo do limite de aceitável (68). A base visual foi bem recebida: os selos de atraso, a validação clara do formulário e o painel "Divisão do cuidado" foram elogiados e cumprem a proposta de dividir o cuidado sem sobrecarregar ninguém. Usuários com familiaridade alta com tecnologia alcançaram SUS médio de 83, e quem usou notebook ficou em torno de 81.

O teste, porém, revelou uma falha estrutural que a equipe não tinha percebido: **não há como editar nem excluir uma tarefa**. Isso zerou a taxa de sucesso da T4 e gerou tarefas duplicadas com dados errados, o que é grave num sistema em que um horário de consulta errado tem consequência real. Também ficou evidente que o sistema penaliza justamente parte do público-alvo (pessoas mais velhas, com pouca familiaridade digital e usando celular): esse grupo teve SUS médio de 41 e cerca de 11 erros por sessão.

**Prioridades para a próxima sprint (refatoração):**

1. Implementar edição e exclusão de tarefas (**PROB-01**), no front-end e na API.
2. Corrigir o formulário de nova tarefa: categoria obrigatória sem pré-seleção e responsável sem preenchimento automático (**PROB-02** e **PROB-05**).
3. Criar o alerta-resumo de atrasadas e deixar a ação "Concluir" visível no card fechado (**PROB-03** e **PROB-04**).
4. Ajustar a lista de compras e o layout no celular (**PROB-06** e **PROB-07**), deixando o feedback de criação (**PROB-08**) para o final da sprint.

## Anexos (Evidências)

### A. Respostas brutas do questionário SUS

_(1 = discordo totalmente, 5 = concordo totalmente)_

**Perguntas:** Q1 usaria com frequência · Q2 desnecessariamente complexo · Q3 fácil de usar · Q4 precisaria de ajuda técnica · Q5 funções bem integradas · Q6 muita inconsistência · Q7 aprenderia rapidamente · Q8 atrapalhado de usar · Q9 senti-me confiante · Q10 precisei aprender muitas coisas.

| ID      | Q1  | Q2  | Q3  | Q4  | Q5  | Q6  | Q7  | Q8  | Q9  | Q10 | SUS  |
| :------ | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :--- |
| **P1**  | 4   | 2   | 4   | 2   | 4   | 2   | 4   | 2   | 3   | 2   | 72,5 |
| **P2**  | 4   | 2   | 4   | 1   | 4   | 2   | 5   | 2   | 4   | 1   | 82,5 |
| **P3**  | 3   | 3   | 2   | 4   | 3   | 2   | 3   | 3   | 2   | 4   | 42,5 |
| **P4**  | 4   | 2   | 4   | 1   | 4   | 2   | 4   | 2   | 4   | 1   | 80,0 |
| **P5**  | 3   | 3   | 2   | 4   | 3   | 3   | 3   | 3   | 2   | 3   | 42,5 |
| **P6**  | 4   | 1   | 5   | 1   | 4   | 2   | 5   | 1   | 4   | 1   | 90,0 |
| **P7**  | 4   | 3   | 3   | 4   | 3   | 2   | 3   | 3   | 2   | 3   | 50,0 |
| **P8**  | 4   | 2   | 4   | 2   | 4   | 2   | 4   | 2   | 4   | 2   | 75,0 |
| **P9**  | 4   | 2   | 4   | 1   | 4   | 3   | 5   | 1   | 4   | 1   | 82,5 |
| **P10** | 3   | 4   | 2   | 5   | 2   | 3   | 2   | 4   | 2   | 4   | 27,5 |
| **P11** | 4   | 2   | 4   | 2   | 3   | 2   | 4   | 2   | 3   | 2   | 70,0 |
| **P12** | 4   | 2   | 4   | 2   | 4   | 2   | 4   | 2   | 4   | 2   | 75,0 |
| **P13** | 4   | 2   | 4   | 1   | 4   | 2   | 4   | 2   | 4   | 1   | 80,0 |

### B. Fluxos inspecionados na interface

- **Tela "Tarefas da rede":** seletor de idoso (Antônio Ribeiro / Maria de Lourdes Campos), abas A fazer / Em andamento / Concluído, Lista de compras e Divisão do cuidado.
- **Formulário "Nova tarefa":** título, categoria (Consulta, Compra, Medicamento, Outro), itens da compra (só na categoria Compra), responsável com sugestão automática, data e hora do prazo, observações e lembretes.
- **Ações por status:** A fazer → Iniciar / Concluir · Em andamento → Voltar para A fazer / Concluir · Concluído → Reabrir. Nenhum status oferece Editar ou Excluir.
- **Visualização no celular (375x812):** navegação inferior (Início, Agenda, Remédios, Tarefas, Mais) e botão flutuante "Nova tarefa".

---

[⬅ Voltar ao índice](../README.md)
