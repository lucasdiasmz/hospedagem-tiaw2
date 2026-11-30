# AcessaMob | Cadastro de medicamentos

Tela de **cadastro de medicamentos** (RF008) em React + Vite. O visual vem do design system comum (`Codigo/design-system/`).

O usuário escolhe o idoso e informa nome, dosagem, categoria, forma, via, vezes por dia, horários, dias da semana e observações. Também pode editar e pausar os remédios já cadastrados, inclusive os criados pela Agenda. No celular, o formulário e a lista se alternam em abas. Os medicamentos ficam no MongoDB, acessado pela API em `Codigo/cadastro-medicamentos/server`, que também informa os idosos da pessoa logada. Só o familiar e o cuidador abrem esta tela.

## Como rodar

Primeiro ligue a API (veja `Codigo/cadastro-medicamentos/server/README.md`). Depois:

```bash
npm install
npm run dev      # servidor de desenvolvimento em http://localhost:5175
npm run build    # gera a versão final em dist/
```

O Vite repassa `/medicamentos` e `/idosos` para a API na porta 3003.

## Estrutura

```
src/
├── App.jsx                      # monta a página e guarda a lista, o idoso escolhido e os avisos
├── main.jsx                     # ponto de entrada
├── components/                  # FormMedicamento, ListaMedicamentos
├── services/api.js              # chamadas à API (VITE_API_URL muda o endereço)
├── utils/medicamentos.js        # frequências, horários padrão e validação
└── styles/cadastro-medicamentos.css   # estilos da tela (o resto vem de design-system/)
```
