# AcessaMob — Perfil do idoso, Linha do tempo e Meu perfil

- `frontend/` — React + Vite + React Router, com o visual do design system comum (`Codigo/design-system/`)
- `backend/` — Node.js + Express + MongoDB (Mongoose)

| Rota no front | Tela | Dados |
|---------------|------|-------|
| `/perfil` | Perfil do idoso: ficha de saúde, mobilidade, rotina e contatos de emergência | API desta pasta (`backend/`) |
| `/linha-do-tempo` | Linha do tempo: o que foi feito com o idoso a cada dia, só para ver | API do Início (`GET /api/idosos/:id/historico`) |
| `/conta` | Meu perfil: foto, nome e telefone do familiar ou do cuidador, e as pessoas que acompanha | API do Início e, para o trabalho do cuidador, a de cuidadores |

No site único estas telas ficam em `/idoso/perfil`, `/idoso/linha-do-tempo` e `/idoso/conta`.

## Como rodar

Precisa do [Node.js](https://nodejs.org) 22.12 ou mais recente. Todas as APIs exigem login, então
rode junto a API do Início (`inicio/server`) e entre pela tela de boas-vindas.

### Com um MongoDB de verdade

```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```

O `npm run seed` apaga e recria os idosos de exemplo no banco do perfil (`acessamob_perfil`). Os
usuários, vínculos e remédios vêm do banco das outras telas (`MONGODB_DB_PRINCIPAL=acessamob`).
A API sobe em `http://localhost:3007`. Teste em `http://localhost:3007/api/health`.

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5179`. O Vite repassa `/api` para o back-end e `/srv/inicio` para a API do Início.

### Demonstração (sem instalar MongoDB)

Nesta pasta, `npm install` instala o back-end e o front-end, e `npm run demo` sobe um MongoDB de
demonstração embutido, cria os dados de exemplo, liga a API e abre o site. Na primeira vez ele baixa
o MongoDB (1 ou 2 minutos). Para entrar, suba a API do Início com o endereço que o terminal mostrar
em `MONGODB_URI`. Os dados voltam ao exemplo original toda vez que o comando é reiniciado.

## Rotas da API (`backend/`)

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /api/health | Status da API e do banco |
| GET | /api/idosos | Idosos que a pessoa logada acompanha |
| GET | /api/idosos/:id | Busca um idoso |
| PUT | /api/idosos/:id | Atualiza a ficha (familiar ou o próprio idoso) |

A API ainda tem as rotas de relatos da primeira versão da Linha do tempo (`/api/idosos/:id/relatos`,
`/api/idosos/:id/relatos/resumo-semana`, `/api/relatos/:id/visto` e `DELETE /api/relatos/:id`).
A tela atual não usa essas rotas: ela lê o que foi registrado no Início.

## Estrutura

```
backend/src/
├── server.js / app.js
├── demo.js                       npm run demo (MongoDB em memória)
├── config/db.js
├── constants/relatos.js          tipos, níveis e papéis dos relatos
├── models/Idoso.js, Relato.js
├── controllers/idosoController.js, relatoController.js
├── routes/idosoRoutes.js, relatoRoutes.js
├── services/acessoPerfil.js      quem pode ver e editar cada idoso
├── services/resumoSemana.js      resumo dos relatos dos últimos 7 dias
├── utils/datas.js                datas no fuso de Brasília
├── middlewares/tratarErros.js
└── seed/                         dados de exemplo (npm run seed)

frontend/src/
├── App.jsx                       rotas (/perfil, /linha-do-tempo e /conta) dentro do Shell comum
├── pages/PerfilIdoso.jsx, LinhaDoTempo.jsx, MinhaConta.jsx
├── components/perfil/            ficha, formulário, modal de edição e "Meu trabalho" do cuidador
├── components/linha-do-tempo/    NavegadorData
├── hooks/useIdosos.js            carrega os idosos e lembra o escolhido
├── services/api.js
└── styles/global.css, ficha.css
```
