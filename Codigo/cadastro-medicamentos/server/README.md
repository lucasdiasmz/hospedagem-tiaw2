# AcessaMob | API de medicamentos

API em Node + Express + Mongoose (MongoDB) usada pela tela `Codigo/cadastro-medicamentos`.

Os documentos têm o mesmo formato do `Codigo/db/db.json` (inclusive o campo `id`, como `med-1`), e a coleção `medicamentos` é a mesma que o Início, a Agenda e a tela Medicamentos leem.

## Como rodar

1. Use o cluster do MongoDB Atlas do grupo (ou crie um gratuito em [MongoDB Atlas](https://www.mongodb.com/atlas), com usuário do banco e IP liberado em *Network Access*).
2. Copie `.env.example` para `.env` e coloque a string de conexão em `MONGODB_URI`, terminando em `/acessamob`. O `.env` não vai para o GitHub.
3. Instale, carregue os dados iniciais e ligue a API:

```bash
npm install
npm run seed     # carrega os medicamentos do db.json (apaga os que já existem na coleção)
npm run dev      # API em http://localhost:3003
```

Não rode `npm run seed` no banco compartilhado sem combinar com o grupo. Depois rode a tela em outro terminal (`Codigo/cadastro-medicamentos`, `npm run dev`).

## Rotas

Todas, menos `/saude`, exigem a sessão (cookie assinado conferido com `Codigo/auth`). Cadastrar, editar e pausar é do familiar e do cuidador.

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/saude` | `{ ok: true }` |
| GET | `/idosos` | idosos da pessoa logada: `[{ id, nome, apelido }]` |
| GET | `/medicamentos` | Lista os dos idosos da pessoa. Aceita `?idosoId=ido-1` |
| POST | `/medicamentos` | Cadastra. O `id` (`med-N`) é gerado pela API |
| PUT | `/medicamentos/:id` | Edita nome, dosagem, forma, via, frequência, horários, dias, categoria e observações |
| PATCH | `/medicamentos/:id` | Pausa ou retoma: `{ "ativo": false }` |

Erros de validação voltam com status 400 e `{ "erro": "..." }`.

## Estrutura

```
src/
├── server.js                # liga a API sozinha (porta 3003)
├── app.js                   # rotas e sessão (também usado pelo Codigo/servidor-unico)
├── repo.js                  # leitura das coleções globais (usuários, idosos, vínculos)
├── models/Medicamento.js    # esquema do Mongoose (validações e catálogos do db.json)
└── routes/medicamentos.js   # rotas
scripts/seed.js              # carrega o db.json no banco
```
