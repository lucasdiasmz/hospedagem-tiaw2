# AcessaMob | API de tarefas da rede de apoio

API em Node + Express + Mongoose (MongoDB) usada pela tela `Codigo/tarefas` (RF006).

Os documentos têm o mesmo formato do `Codigo/db/db.json` (coleção `tarefasRede`, com `id` como `trd-1`). Ela roda na porta **3004** para poder ficar ligada junto com a API do cadastro de medicamentos (porta 3003).

## Como rodar

1. Use o mesmo cluster do MongoDB Atlas de `Codigo/cadastro-medicamentos/server` (ou crie um gratuito, com usuário do banco e IP liberado em *Network Access*).
2. Copie `.env.example` para `.env` e coloque a string de conexão em `MONGODB_URI`, terminando em `/acessamob`. O `.env` não vai para o GitHub.
3. Instale, carregue os dados iniciais e ligue a API:

```bash
npm install
npm run seed     # carrega as tarefas do db.json (apaga as que já existem na coleção)
npm run dev      # API em http://localhost:3004
```

Não rode `npm run seed` no banco compartilhado sem combinar com o grupo. Depois rode a tela em outro terminal (`Codigo/tarefas`, `npm run dev`).

## Rotas

Todas, menos `/saude`, exigem a sessão (cookie assinado conferido com `Codigo/auth`). Criar e mudar tarefas é do familiar e do cuidador; o idoso só lê.

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/saude` | `{ ok: true }` |
| GET | `/idosos` | idosos da pessoa, cada um com os membros da rede: `{ eu, idosos: [{ id, nome, apelido, membros }] }` |
| GET | `/tarefas-rede` | Lista as dos idosos da pessoa, ordenadas pelo prazo. Aceita `?idosoId=ido-1` e `?status=a_fazer` |
| POST | `/tarefas-rede` | Cria. O `id` (`trd-N`) é gerado pela API e toda tarefa nova começa em `a_fazer` |
| PATCH | `/tarefas-rede/:id` | Muda de aba: `{ "status": "em_andamento" }` |
| PATCH | `/tarefas-rede/:id` | Marca itens da compra: `{ "itensComprados": [0, 2] }` (posições na lista) |
| PATCH | `/tarefas-rede/:id` | Edita: `titulo`, `categoria`, `responsavelId`, `prazo`, `observacoes`, `lembretes`, `itensCompra` |

Regras:

- `status` é `a_fazer`, `em_andamento` ou `concluido`, e `categoria` é `Consulta`, `Compra`, `Medicamento` ou `Outro` (catálogos do `db.json`).
- O responsável precisa ser alguém da rede de apoio do idoso.
- Só tarefas da categoria `Compra` guardam `itensCompra`; nas outras a lista fica vazia.
- Quando todos os itens de uma compra ficam comprados, a tarefa vai sozinha para `concluido`.
- `concluidoEm` é preenchido ao concluir e volta para `null` ao reabrir.

Erros de validação voltam com status 400 e `{ "erro": "..." }`.

## Estrutura

```
src/
├── server.js                # liga a API sozinha (porta 3004)
├── app.js                   # rotas e sessão (também usado pelo Codigo/servidor-unico)
├── repo.js                  # leitura das coleções globais (usuários, idosos, vínculos)
├── models/TarefaRede.js     # esquema do Mongoose (validações e catálogos do db.json)
└── routes/tarefasRede.js    # rotas
scripts/seed.js              # carrega o db.json no banco
```
