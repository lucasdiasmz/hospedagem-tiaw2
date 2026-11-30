# AcessaMob | Tarefas da rede de apoio

Tela de **tarefas da rede de apoio** (RF006 — criar, delegar e acompanhar tarefas de cuidado entre familiares) em React + Vite. O visual vem do design system comum (`Codigo/design-system/`).

O usuário escolhe o idoso e vê:

- **Tarefas da rede**, em abas *A fazer*, *Em andamento* e *Concluído*, com contador. Cada card mostra categoria, responsável e prazo (e o selo *Atrasada*); ao abrir, mostra os detalhes, os botões para mudar a tarefa de aba e a opção de editar.
- **Criar ou editar tarefa**, em uma janela com título, categoria, responsável, prazo, observações, lembretes e, nas compras, a lista de itens com preço. O responsável já vem sugerido: quem tem menos tarefas abertas.
- **Lista de compras do cuidado**, que junta os itens das compras em aberto, soma o total e marca os itens como comprados (a compra é concluída quando todos forem comprados).
- **Divisão do cuidado**, com o percentual das tarefas concluídas que cada membro da rede fez.

No celular, tarefas, compras e divisão ficam em abas. Familiar e cuidador criam, editam e concluem; o idoso só acompanha. A rede de apoio de cada idoso (o familiar responsável e os cuidadores com vínculo ativo) vem da API, e as tarefas ficam no MongoDB, acessado pela API em `Codigo/tarefas/server`.

## Como rodar

Primeiro ligue a API (veja `Codigo/tarefas/server/README.md`). Depois:

```bash
npm install
npm run dev      # servidor de desenvolvimento em http://localhost:5176
npm run build    # gera a versão final em dist/
```

## Estrutura

```
src/
├── App.jsx                      # monta a página e guarda as tarefas, o idoso escolhido e os avisos
├── main.jsx                     # ponto de entrada
├── components/                  # ListaTarefas, FormTarefa, ListaCompras, DivisaoCuidado, Icones
├── services/api.js              # chamadas à API (VITE_API_URL muda o endereço)
├── utils/tarefas.js             # abas, prazos, sugestão de responsável, divisão e validação
└── styles/tarefas.css           # estilos da tela (o resto vem de design-system/)
```
