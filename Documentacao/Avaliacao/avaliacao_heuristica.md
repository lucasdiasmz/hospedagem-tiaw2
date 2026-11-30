[⬅ Voltar ao índice](../README.md)

# Avaliação Heurística

Relatório de avaliação heurística dos wireframes do aplicativo (média fidelidade, versão 1.0), feito na Etapa 2, quando o projeto ainda tinha o nome provisório **RedeCuidado** e era pensado como app mobile. Os wireframes avaliados estão em [wireframes.jpeg](../images/wireframes.jpeg), e o documento original, em [relatorio-avaliacao-heuristica.pdf](relatorio-avaliacao-heuristica.pdf).

## 1. Escopo e método

Objeto avaliado: as 8 telas do app RedeCuidado (Onboarding e Cadastro, Hoje, Buscar Cuidadores, Perfil do Cuidador e Agendamento, Agenda, Medicamentos, Tarefas da Rede de Apoio e Diário de Cuidado), a versão simplificada para idosos, os fluxos principais e o mapa de navegação. Referência: as 10 heurísticas de usabilidade de Nielsen. Escala de severidade: Nielsen (1994), de 0 a 4, considerando frequência, impacto e persistência. Procedimento: duas passagens sobre o material: uma visão geral do fluxo e outra detalhada, comparando cada elemento com cada heurística. Cada problema foi registrado com heurística violada, descrição objetiva, severidade e recomendação de correção.

### Escala de severidade utilizada

| Grau | Severidade | Descrição |
| ---- | ---------- | --------- |
| 0 | Não é problema | A observação não representa um problema de usabilidade. |
| 1 | Cosmético | Não compromete o uso; corrigir apenas se houver tempo. |
| 2 | Menor | Causa lentidão ou pequeno incômodo; correção com baixa urgência. |
| 3 | Maior | Dificulta significativamente a tarefa; correção de alta prioridade. |
| 4 | Catástrofe | Impede concluir a tarefa; correção obrigatória antes do lançamento. |

## 2. Resumo executivo

Foram identificados 30 problemas distribuídos nas 10 heurísticas: 10 de severidade 3 (Maior), 18 de severidade 2 (Menor) e 2 de severidade 1 (Cosmético). Nenhum problema de severidade 4 foi encontrado. Os pontos mais críticos giram em torno de três temas: segurança das ações de saúde (SOS, registro de dose, cadastro de medicamento e privacidade dos registros), acessibilidade real (o perfil não contempla deficiência auditiva) e consistência entre telas (mesma dose em quatro lugares, sem regra de sincronização).

| Heurística | Problemas | Achados |
| ---------- | --------- | ------- |
| H1 - Visibilidade do status do sistema | 2 | P06, P13 |
| H2 - Correspondência com o mundo real | 2 | P10, P24 |
| H3 - Controle e liberdade do usuário | 2 | P01, P07 |
| H4 - Consistência e padrões | 8 | P02, P08, P09, P15, P20, P22, P23, P26 |
| H5 - Prevenção de erros | 3 | P05, P19, P27 |
| H6 - Reconhecimento em vez de memorização | 5 | P11, P14, P17, P18, P21 |
| H7 - Flexibilidade e eficiência de uso | 2 | P03, P30 |
| H8 - Estética e design minimalista | 3 | P04, P16, P25 |
| H9 - Ajudar a reconhecer, diagnosticar e recuperar erros | 1 | P28 |
| H10 - Ajuda e documentação | 2 | P12, P29 |

### Prioridades de correção (severidade 3)

- P03 (H7): Incluir a seção Como prefere ser avisado(a) (som, vibração, flash, texto), preferência por Libras/legendas e outras necessidades, ligadas às notificações e ao SOS. Mostrar prévia ao vivo de fonte e contraste.
- P05 (H5): Separar os dois botões. Acionar o SOS com pressão longa ou contagem regressiva curta com botão Cancelar, e mostrar confirmação de quem foi avisado.
- P06 (H1): Após o toque, mudar o card para confirmado (check e horário), exibir aviso curto e desabilitar o botão. Adiar deve oferecer opções (10, 30 ou 60 min).
- P07 (H3): Oferecer Desfazer por alguns segundos após o registro e permitir editar o registro depois no Diário.
- P10 (H2): Incluir cabeçalho Cuidando de: (nome) com troca de pessoa e adaptar os rótulos por perfil (por exemplo, Ela tomou).
- P11 (H6): Dar acesso fixo (aba ou atalho Ver todos os medicamentos na Hoje) e corrigir o mapa de navegação indicando a origem da tela.
- P19 (H5): Dosagem estruturada (número mais unidade), sugestão de nomes de medicamentos, validação inline e tela de revisão antes de salvar.
- P22 (H4): Definir fonte única de verdade: Medicamentos gera os itens e as demais telas mostram o mesmo estado, com o mesmo comportamento.
- P27 (H5): Definir permissões por papel, indicar Visível para: em cada registro e pedir confirmação antes de compartilhar com profissional externo.
- P28 (H9): Criar catálogo de estados (vazio, carregando, erro, sucesso) no Design System, com linguagem simples e ação de recuperação.

## 3. Relatório de achados

Cada linha rastreia a heurística violada até a correção proposta, na ordem das telas do wireframe.

| # | Tela | Heurística violada | Descrição do problema | Severidade | Recomendação de correção |
| - | ---- | ------------------ | --------------------- | ---------- | ------------------------ |
| P01 | 1. Cadastro | H3 - Controle e liberdade do usuário | As telas de cadastro têm barra de progresso e botão Continuar/Próximo/Finalizar, mas nenhuma seta Voltar nem Cancelar (diferente das telas 3, 6 e 8, que têm seta). Quem escolheu o perfil errado não consegue corrigir sem recomeçar. | 2 - Menor | Adicionar seta Voltar no topo de todas as etapas, preservando os dados já preenchidos, e opção de sair do cadastro. |
| P02 | 1. Cadastro | H4 - Consistência e padrões | Indicação de progresso inconsistente: a tela 1 usa 3 pontinhos (parecem carrossel), a tela 2 diz Etapa 2 de 4 e a tela 3 diz Etapa 4 de 4, sem mostrar a etapa 3. | 2 - Menor | Usar um único indicador Etapa X de N desde a primeira tela, documentar todas as etapas de cada perfil e remover os pontinhos se não houver carrossel. |
| P03 | 2. Perfil de acessibilidade | H7 - Flexibilidade e eficiência de uso | O perfil cobre apenas mobilidade e duas preferências visuais (fonte maior e alto contraste). Não há opções para deficiência auditiva (alerta por vibração/luz, texto no lugar de áudio, Libras), baixa visão ou cognição, embora o princípio de design seja Acessibilidade primeiro. As preferências também não mostram prévia do efeito. | 3 - Maior | Incluir a seção Como prefere ser avisado(a) (som, vibração, flash, texto), preferência por Libras/legendas e outras necessidades, ligadas às notificações e ao SOS. Mostrar prévia ao vivo de fonte e contraste. |
| P04 | 3. Hoje | H8 - Estética e design minimalista | A tela reúne saudação, card de medicamento com 3 botões, barra de progresso, 4 contadores, linha do tempo, Registro rápido, SOS e seletor de humor. Isso contraria o princípio Uma ação principal por tela e faz os elementos competirem pela atenção. | 2 - Menor | Manter no topo apenas o próximo medicamento, o SOS e a linha do tempo. Mover contadores e humor para uma área recolhível ou para o Diário. |
| P05 | 3. Hoje | H5 - Prevenção de erros | O botão SOS flutuante fica colado ao Registro rápido, sobre a linha do tempo. O wireframe não define confirmação nem cancelamento, então um toque acidental pode disparar um alerta falso para toda a rede (ou um toque impreciso pode falhar numa emergência real). | 3 - Maior | Separar os dois botões. Acionar o SOS com pressão longa ou contagem regressiva curta com botão Cancelar, e mostrar confirmação de quem foi avisado. |
| P06 | 3. Hoje | H1 - Visibilidade do status do sistema | Ao tocar Tomei, Recusou ou Adiar, não há estado de resposta desenhado: o card não muda, não mostra horário registrado nem quem foi notificado, e Adiar não informa por quanto tempo. O usuário pode tocar de novo e registrar dose duplicada. | 3 - Maior | Após o toque, mudar o card para confirmado (check e horário), exibir aviso curto e desabilitar o botão. Adiar deve oferecer opções (10, 30 ou 60 min). |
| P07 | 3. Hoje | H3 - Controle e liberdade do usuário | Tomei e Recusou registram um evento de saúde sem opção de desfazer. Para público idoso, o toque por engano é provável. | 3 - Maior | Oferecer Desfazer por alguns segundos após o registro e permitir editar o registro depois no Diário. |
| P08 | 3. Hoje e 8. Diário | H4 - Consistência e padrões | O humor é registrado com 5 emojis sem rótulo na tela Hoje e com 4 opções rotuladas (Feliz, Apático, Irritado, Triste) no Diário: escalas diferentes para o mesmo dado. | 2 - Menor | Definir uma escala única, com os mesmos itens e rótulos, como componente do Design System usado nas duas telas. |
| P09 | 3. Hoje e 4. Buscar | H4 - Consistência e padrões | O ícone de engrenagem aparece no topo de Hoje e de Buscar Cuidadores, e o mapa de navegação cita ainda o ícone de perfil. O destino de cada um não é claro (configurações, filtros ou perfil/acessibilidade). | 2 - Menor | Engrenagem só para Configurações, ícone de funil para filtros e avatar para perfil e acessibilidade, iguais em todas as telas. |
| P10 | 3. Hoje | H2 - Correspondência com o mundo real | Os botões estão em primeira pessoa (Olá, Maria!, Tomei) e não há seletor de quem recebe o cuidado. Para Familiar/Cuidador, o wireframe não deixa claro de quem são os dados nem faz sentido o texto Tomei quando outra pessoa confirma. | 3 - Maior | Incluir cabeçalho Cuidando de: (nome) com troca de pessoa e adaptar os rótulos por perfil (por exemplo, Ela tomou). |
| P11 | Navegação geral | H6 - Reconhecimento em vez de memorização | Medicamentos, função crítica, não está na barra inferior (Hoje, Agenda, Cuidadores, Tarefas, Diário) e o mapa de navegação não deixa claro em qual aba ele fica. O acesso parece depender do card da Hoje ou do usuário lembrar o caminho. | 3 - Maior | Dar acesso fixo (aba ou atalho Ver todos os medicamentos na Hoje) e corrigir o mapa de navegação indicando a origem da tela. |
| P12 | 4. Buscar | H10 - Ajuda e documentação | O selo 95% compatível não explica o critério (mobilidade, horário, preço?). Sem essa informação, o usuário não sabe se pode confiar no percentual. | 2 - Menor | Adicionar tooltip ou linha explicando o cálculo (por exemplo, Atende cadeira motorizada e tem horário disponível quinta à tarde). |
| P13 | 4. Buscar | H1 - Visibilidade do status do sistema | Os chips de filtro não mostram estado ativo, não há contagem de resultados nem ordenação, e não há estado de resultado vazio. | 2 - Menor | Chips com estado selecionado e X para remover, texto N cuidadores encontrados, opção Ordenar por e tela de vazio sugerindo relaxar filtros. |
| P14 | 5. Perfil e agendamento | H6 - Reconhecimento em vez de memorização | O bottom sheet de agendamento (data, tipo de serviço, confirmação) não exibe preço nem resumo. O valor fica na aba Serviços e preços, e o usuário precisa lembrar dele. | 2 - Menor | Mostrar resumo fixo no sheet (cuidador, serviço, data e valor) e repetir na confirmação. |
| P15 | 5. Perfil e agendamento | H4 - Consistência e padrões | A aba Disponib. aparece truncada e o coração de favoritar não tem rótulo. | 1 - Cosmético | Renomear para Horários (ou permitir rolagem das abas) e adicionar rótulo acessível ao ícone. |
| P16 | 6. Agenda | H8 - Estética e design minimalista | O botão flutuante + cobre o rótulo (Medicamento) do último item da lista e continuará cobrindo conteúdo ao rolar. | 2 - Menor | Reservar margem inferior na lista ou reposicionar o botão. |
| P17 | 6. Agenda | H6 - Reconhecimento em vez de memorização | Os tipos de evento são diferenciados por bolinhas de cor quase iguais, sem legenda; a informação depende do rótulo entre parênteses. | 2 - Menor | Usar ícone distinto por tipo, com legenda e contraste suficiente, sem depender só da cor. |
| P18 | 7. Medicamentos (cadastro) | H6 - Reconhecimento em vez de memorização | Os campos usam só placeholder como rótulo (Nome, Dosagem, Frequência, Horários). Ao digitar, o rótulo some e não há indicação de campos obrigatórios. | 2 - Menor | Rótulos persistentes acima dos campos, placeholder apenas como exemplo e marcação de obrigatórios. |
| P19 | 7. Medicamentos (cadastro) | H5 - Prevenção de erros | Dosagem e frequência parecem texto livre, sem unidade nem validação, e não há revisão antes de Salvar. Erro de dado em medicação tem impacto direto na saúde. | 3 - Maior | Dosagem estruturada (número mais unidade), sugestão de nomes de medicamentos, validação inline e tela de revisão antes de salvar. |
| P20 | 7. Medicamentos (cadastro) | H4 - Consistência e padrões | Cada opção de lembrete mostra checkbox e toggle ao mesmo tempo: dois controles para uma decisão. | 2 - Menor | Usar apenas toggle (padrão de configurações) em todas as opções. |
| P21 | 7. Medicamentos | H6 - Reconhecimento em vez de memorização | O gráfico de adesão semanal tem barras finas, sem eixo de valores e com legenda (Tomadas, Perdidas) minúscula e em tons parecidos; é difícil de ler, principalmente por idosos. | 1 - Cosmético | Rótulos de valor nas barras, legenda maior e diferenciação por padrão ou forma, não só por cor. |
| P22 | Hoje, Agenda, Medicamentos e Tarefas | H4 - Consistência e padrões | A mesma dose (Losartana) aparece em quatro telas (botão Tomei, item na Agenda, lista em Medicamentos e tarefa Tomar losartana) sem regra de sincronização. Não fica claro se confirmar em um lugar atualiza os outros, o que pode gerar registro duplicado. | 3 - Maior | Definir fonte única de verdade: Medicamentos gera os itens e as demais telas mostram o mesmo estado, com o mesmo comportamento. |
| P23 | 8. Tarefas (compras) | H4 - Consistência e padrões | O checkbox tem dupla função: o item Sabonete aparece marcado, mas existe o botão separado Marcar como comprado. O Total de R$ 47,30 não diz se considera todos os itens ou só os marcados. | 2 - Menor | Checkbox significa comprado (item riscado na hora) ou trocar o botão por Registrar compras; rotular o total (por exemplo, Total estimado - 3 itens). |
| P24 | 8. Tarefas (divisão) | H2 - Correspondência com o mundo real | A Divisão do cuidado exibe 45%, 30%, 20% e 10% (soma 105%) sem dizer o que mede, e o Placar de contribuição pode virar cobrança entre familiares, o que destoa do tom acolhedor proposto. | 2 - Menor | Corrigir os valores, explicar a métrica (por exemplo, tarefas concluídas nos últimos 30 dias), permitir ocultar e validar o placar com usuários. |
| P25 | 9. Diário | H8 - Estética e design minimalista | O Registro rápido (até 10s) tem 5 grupos e cerca de 17 opções, além de observação e microfone. A promessa de 10 segundos é difícil de cumprir. | 2 - Menor | Mostrar 2 grupos mais usados e Mais categorias, lembrando as últimas escolhas. |
| P26 | 9. Diário | H4 - Consistência e padrões | Recusou aparece em Alimentação e também existe o grupo Recusas (Refeição, Medicamento, Banho): dois caminhos para a mesma ocorrência. Também não fica claro se as opções são de seleção única ou múltipla. | 2 - Menor | Unificar as opções e indicar seleção múltipla com chips que mostram estado selecionado. |
| P27 | 9. Diário | H5 - Prevenção de erros | Registros de saúde e comportamento (por exemplo, recusou o banho 3 vezes) ficam na linha do tempo da rede inteira, sem qualquer controle de visibilidade por papel (idoso, familiar, profissional). Dado de saúde é dado pessoal sensível (LGPD). | 3 - Maior | Definir permissões por papel, indicar Visível para: em cada registro e pedir confirmação antes de compartilhar com profissional externo. |
| P28 | Global | H9 - Ajudar a reconhecer, diagnosticar e recuperar erros | Nenhuma tela de erro ou estado alternativo foi desenhada: falha de rede ao confirmar dose, horário indisponível no agendamento, campo inválido, lista vazia. | 3 - Maior | Criar catálogo de estados (vazio, carregando, erro, sucesso) no Design System, com linguagem simples e ação de recuperação. |
| P29 | Global | H10 - Ajuda e documentação | Não há ajuda: sem tooltips, tour de primeiro uso, FAQ ou contato de suporte, apesar de fluxos integrados complexos (Agenda gerando tarefa e lista de compras). | 2 - Menor | Mini tour de 3 passos no primeiro uso, ícone de ajuda contextual em Tarefas e Diário e item Ajuda no perfil. |
| P30 | Versão simplificada (Idoso) | H7 - Flexibilidade e eficiência de uso | A versão simplificada é um ponto forte, mas não define como é ativada ou alternada nem como acessar o que ficou de fora (Medicamentos, Cuidadores). | 2 - Menor | Ativar automaticamente para o perfil Idoso, oferecer Modo simples em Configurações e um botão Mais opções. |

## 4. Pontos positivos

- Escolha de perfil por cards grandes e botão primário único no onboarding (H6, H8).
- Princípios de design claros e, em geral, coerentes com as telas: acolhimento e integração entre módulos.
- Versão simplificada da tela Hoje para idosos: poucos botões grandes, texto direto e SOS sempre acessível (H2, H7).
- Linha do tempo unificada do dia e alerta de estoque baixo ligado à lista de compras (H1, H6).
- Lembrete que repete se a dose não for confirmada e aviso ao familiar (H5).
- Filtro Compatível com minha mobilidade e navegação inferior consistente entre as telas (H4, H7).

## 5. Limitações e próximos passos

- Avaliação baseada em wireframes estáticos em escala de cinza: interações, animações, tamanhos reais de fonte e contraste só podem ser verificados no protótipo navegável.
- O método recomenda 3 a 5 avaliadores independentes; este relatório representa uma avaliação individual e deve ser consolidado com os achados dos demais avaliadores (eliminar duplicidades e discutir divergências de severidade).
- A avaliação heurística não substitui o teste com usuários reais; sugere-se validar os achados P03, P05, P10 e P27 com idosos, familiares e cuidadores, incluindo pessoas surdas.

---

[⬅ Voltar ao índice](../README.md)
