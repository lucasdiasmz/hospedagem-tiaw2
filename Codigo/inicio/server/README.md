# AcessaMob — backend do Início

API em Node.js + Express sobre o modelo de dados de `Codigo/db/db.json`. Além da tela Início, atende
o login e o cadastro (tela de boas-vindas), a tela Vincular, o Meu perfil e a Linha do tempo.
Sem configuração, carrega o `db.json` em memória (as mudanças somem ao reiniciar).
Com `MONGODB_URI` definida, usa o MongoDB — nenhuma outra mudança é necessária.

## Como rodar

```bash
cd server
npm install
npm run dev      # http://localhost:3001/api, reinicia ao salvar
npm test         # testes da API (em memória)
```

Para usar o MongoDB, copie `.env.example` para `.env` e preencha `MONGODB_URI`
(ex.: `mongodb://localhost:27017` ou a URI do MongoDB Atlas). Na primeira conexão, cada coleção
vazia é populada com o conteúdo do `db.json`.

Para criar (ou recriar do zero) o banco a partir do `db.json`:

```bash
npm run seed     # apaga as coleções do banco MONGODB_DB e carrega o db.json de novo
```

O banco tem uma coleção por lista do `db.json` (`usuarios`, `idosos`, `medicamentos`...), com o
`id` do JSON como `_id`, mais a coleção `catalogos` (um documento só). Para rodar os testes contra o MongoDB:
`TEST_MONGODB_URI=mongodb://localhost:27017 npm test` (cria um banco `acessamob_teste_*` por teste).

Com `npm run dev` rodando aqui e no front, o Vite repassa `/api` para este servidor.

## Banco do projeto (MongoDB Atlas)

O banco oficial do projeto fica no MongoDB Atlas (cluster `cluster0.xxusils.mongodb.net`, banco
`acessamob`) e aceita conexões de qualquer rede. Para usá-lo:

1. Peça ao grupo o usuário e a senha do banco (não ficam no repositório).
2. Crie o arquivo `server/.env` com:

   ```
   PORT=3001
   MONGODB_URI=mongodb+srv://USUARIO:SENHA@cluster0.xxusils.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
   MONGODB_DB=acessamob
   ```

3. Rode `npm install` e `npm run dev`. O terminal deve mostrar `banco: mongo`.

Não rode `npm run seed` no banco compartilhado sem combinar com o grupo: ele apaga os dados e
recarrega o `db.json`.

## Usuário logado

O usuário vem da sessão: um cookie assinado, criado ao entrar e conferido por todas as APIs
(`Codigo/auth`). Cuidadores só acessam os idosos com vínculo ativo; clientes (familiares), os
idosos que cadastraram e os que acompanham por código ou convite.

As contas de exemplo do `db.json` não têm senha. Para dar uma senha a uma delas (ou trocar a de quem
esqueceu), com o `MONGODB_URI` no `.env`: `npm run senha -- carla.ribeiro@email.com`.

## Rotas

| Método | Rota | O que faz |
|---|---|---|
| GET | `/api/saude` | `{ ok, banco: "memoria" \| "mongo" }` |
| GET | `/api/catalogos` | listas de opções (formas de remédio, status...) |
| POST | `/api/auth/entrar` | `{ email, senha }` → cria o cookie da sessão |
| POST | `/api/auth/cadastrar` | cria a conta (`papel`: idoso, cliente ou cuidador) e já entra |
| POST | `/api/auth/sair` | apaga o cookie da sessão |
| GET/PATCH | `/api/usuarios/eu` | usuário logado + perfil de cuidador ou cliente / muda nome e telefone |
| PUT/DELETE | `/api/usuarios/eu/foto` | foto da conta (tela Meu perfil) |
| GET | `/api/usuarios/:usuarioId/foto` | foto de outra pessoa da rede |
| GET/POST | `/api/vinculo` | tela Vincular: o código do idoso ou os idosos acompanhados / entra na rede com o código |
| GET/POST | `/api/idosos` | idosos que o usuário acompanha / o familiar cadastra mais uma pessoa |
| POST | `/api/idosos/entrar-com-convite` | entra na rede com um código de convite |
| GET | `/api/idosos/:idosoId` | dados do idoso |
| GET/PUT/DELETE | `/api/idosos/:idosoId/foto` | foto do idoso |
| GET | `/api/idosos/:idosoId/dias/:data` | linha do tempo do dia: `{ idosoId, data, itens, anotacoes }` |
| GET | `/api/idosos/:idosoId/historico?data=` | o que foi feito no dia, para a tela Linha do tempo |
| PATCH | `/api/idosos/:idosoId/dias/:data/itens/:itemId` | registra o item no dia (ver abaixo) |
| POST | `/api/idosos/:idosoId/dias/:data/anotacoes` | `{ hora, texto }` (até 120 caracteres) |
| DELETE | `/api/idosos/:idosoId/dias/:data/anotacoes/:id` | só o autor pode apagar |
| GET/POST | `/api/idosos/:idosoId/chamados` | lista / abre chamado de ajuda `{ mensagem? }` |
| PATCH | `/api/idosos/:idosoId/chamados/:id` | `{ acao: "indo" \| "resolvido" \| "reabrir" }` (aceita ainda `{ status }`) |
| GET | `/api/idosos/:idosoId/rede` | quem está na rede: nome, telefone, função e quem cadastrou |
| DELETE | `/api/idosos/:idosoId/rede/:usuarioId` | tira alguém da rede (quem cadastrou ou o idoso) ou sai dela (o próprio id) |
| POST | `/api/idosos/:idosoId/convites` | `{ papel }` → código de convite, válido uma vez por 7 dias |
| GET | `/api/avisos` | pedidos de ajuda abertos dos idosos que acompanha e solicitações de atendimento |
| POST | `/api/solicitacoes/:id/resposta` | o cuidador responde `{ aceitar: true \| false }`; aceitar cria o agendamento (`agendamentos`) e a visita na Agenda (`eventosAgenda`) e coloca o cuidador na rede |
| GET/POST | `/api/idosos/:idosoId/medicamentos` | lista / cadastra remédio |
| GET/PATCH/DELETE | `/api/idosos/:idosoId/medicamentos/:id` | |
| … | `/api/idosos/:idosoId/tarefas[/:id]` | mesmo padrão |
| … | `/api/idosos/:idosoId/consultas[/:id]` | mesmo padrão |

`data` é `AAAA-MM-DD`; horários são `HH:MM`. Erros voltam como `{ erro: "mensagem" }`.

### Linha do tempo do dia

Os itens são montados a partir de quatro coleções: `medicamentos` ativos (um item por horário),
`tarefas` ativas do dia da semana, `consultas` da data (não canceladas) e `agendamentos` da data
(visitas de cuidadores). Cada item:

```json
{
  "chave": "medicamento:med-1@08:00", "tipo": "medicamento", "itemId": "med-1",
  "horarioPrevisto": "08:00", "horario": "08:00", "titulo": "Losartana 50 mg", "detalhe": "Pressão arterial",
  "status": "feito", "horarioRegistro": "08:10", "registradoPor": "usr-1", "horarioAdiado": null
}
```

O `PATCH .../itens/:itemId` aceita:
- `status`: `"feito"`, `"recusou"` ou `null` (desfaz). Grava `horarioRegistro` (agora, ou o enviado) e `registradoPor`.
- `horarioAdiado`: `"HH:MM"` para adiar, ou `null` para voltar ao previsto. *Campo novo em `registros`, não existe no `db.json`.*
- `horarioPrevisto`: obrigatório só se o item aparece mais de uma vez no dia (remédio com dois horários).

## Estrutura

```
src/
├── index.js              # sobe o servidor
├── seed.js               # npm run seed: cria o banco MongoDB a partir do db.json
├── definir-senha.js      # npm run senha: define a senha de uma conta
├── app.js                # sessão, rotas gerais e tratamento de erros
├── validacao.js          # validação dos dados recebidos
├── rotas/
│   ├── auth.js           # entrar, cadastrar e sair
│   ├── usuarios.js       # a conta de quem está logado (Meu perfil) e fotos
│   ├── vinculo.js        # tela Vincular (código do idoso)
│   ├── idosos.js         # idosos, dia, histórico, registros, anotações, chamados, rede e convites
│   ├── avisos.js         # avisos de quem está logado e resposta às solicitações
│   └── cadastros.js      # CRUD de medicamentos, tarefas e consultas
├── servicos/
│   ├── dia.js            # monta a linha do tempo do dia
│   ├── acesso.js         # quem pode ver qual idoso
│   ├── rede.js           # rede de apoio com telefones; tirar alguém da rede
│   ├── historico.js      # o dia inteiro para a Linha do tempo
│   ├── convites.js       # códigos de convite de uso único
│   ├── vinculo.js        # código fixo do idoso e entrada na rede
│   ├── idoso.js          # dados do idoso no cadastro
│   ├── foto.js           # fotos das pessoas da rede
│   └── tempo.js          # data/hora local
├── repositorios/
│   ├── index.js          # escolhe memória ou MongoDB pela MONGODB_URI
│   ├── memoria.js
│   └── mongo.js          # uma coleção por lista do db.json; o "id" vira _id
└── dados/db.js           # lê o db.json e gera ids no mesmo padrão ("med-1a2b3c4d")
```
