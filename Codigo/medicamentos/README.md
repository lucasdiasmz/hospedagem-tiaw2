# AcessaMob — Medicamentos (doses do dia)

Tela de Thiago Guerra de Araújo para o AcessaMob, feita em React: os remédios do dia, dose por dose, com a régua do dia e a próxima dose em destaque. O visual vem do design system comum (`Codigo/design-system/`).

## Executar

Use Node.js 22.12 ou superior. No terminal desta pasta:

```powershell
npm install
npm run api
```

Em outro terminal, na mesma pasta:

```powershell
npm run dev
```

Abra http://localhost:5177 (o mesmo conteúdo também responde em `/medicamentos.html`). O Vite repassa `/api` para a API na porta 3005.

Sem `MONGODB_URI` configurada, o servidor lê e salva no `db.json` desta pasta.

## Dados

- O seletor mostra os idosos que a pessoa logada acompanha (a mesma pessoa escolhida nas outras telas).
- A lista mostra somente medicamentos ativos do idoso selecionado.
- Cada horário de `horarios` representa uma dose separada.
- As confirmações são salvas em `registros`, com `tipo: "medicamento"`, `itemId`, `idosoId`, `data` e `horarioPrevisto` — a mesma coleção que o Início e a Agenda usam.
- Um registro `feito` aparece como **Tomado**. Um registro `recusou` aparece como **Recusado**. Sem registro, a dose fica **Pendente**. Uma dose adiada no Início aparece com o horário adiado.
- **Desfazer registro** remove somente a confirmação daquela dose no dia.
- O próximo medicamento é a primeira dose pendente na ordem dos horários, incluindo doses atrasadas.
- A data usa o fuso de São Paulo. Recarregue a página quando o dia mudar.

O autor de cada confirmação é a pessoa logada (sessão conferida com `Codigo/auth`). Idoso, familiar e cuidador registram doses; cadastrar remédio leva ao Cadastro de medicamentos.

## API (`servidor.js`)

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/saude` | `{ ok: true }` |
| GET | `/api/idosos` | idosos da pessoa logada |
| GET | `/api/medicamentos?idosoId=` | doses do dia do idoso |
| PATCH | `/api/medicamentos/:id` | registra a dose: `{ "status": "Tomado" \| "Recusado" \| "Pendente", "data" }` |

## Usar MongoDB

1. Crie uma instância MongoDB local ou use o cluster Atlas do grupo.
2. Copie `.env.example` para `.env`.
3. Preencha a URI de conexão no `.env`, somente no seu computador:

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=acessamob
PORT=3005
```

4. Importe os dados do grupo (necessário só num banco vazio):

```powershell
npm run mongo:importar
```

Cada lista do JSON vira uma coleção, incluindo `medicamentos`, `idosos` e `registros`. Os catálogos são guardados em um documento da coleção `catalogos`. A importação mantém documentos que já tenham o mesmo ID, sem substituí-los.

5. Reinicie a API (`npm run api`). O terminal deve mostrar **Banco: MongoDB**. A aplicação passa a ler e gravar no MongoDB; o JSON não é sincronizado automaticamente.

Se a rede recusar a consulta DNS do Atlas, configure `MONGODB_DNS=1.1.1.1,8.8.8.8` no `.env`. Isso altera somente o resolvedor usado pelo processo da API, sem mudar a rede do computador.

## Arquivos principais

- `src/App.jsx`: tela, seleção do idoso, busca e ações.
- `src/Detalhes.jsx`: janela de detalhes da dose.
- `src/medicamentos.css`: estilos da tela (o resto vem de `design-system/`).
- `src/main.jsx`: inicia o React.
- `servidor.js`: API e acesso a JSON ou MongoDB (também usada pelo `Codigo/servidor-unico`).
- `db.json`: dados de exemplo do grupo.
- `vite.config.js`: porta 5177 e encaminhamento da API para a porta 3005.

Para compilar: `npm run build`. Não envie `node_modules`, `dist` ou `.env` ao GitHub.
