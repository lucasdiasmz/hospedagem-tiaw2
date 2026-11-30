# AcessaMob — Cuidadores e Mensagens

Tela de Thiago Guerra de Araújo: busca de cuidadores, perfil profissional (RF002 e RF003), solicitação de atendimento (RF004), avaliação (RF005) e mensagens entre a família e o cuidador. O visual vem do design system comum (`Codigo/design-system/`).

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

Abra http://127.0.0.1:5178 (busca). O perfil de um cuidador abre em `perfil.html?id=cui-1`, e as mensagens, em `mensagens.html`. O Vite repassa `/api` para a API na porta 3006.

## Telas

- **Busca** (`index.html`): busca por nome, filtros (serviço, dia, preço máximo, nota mínima, registro profissional) e ordenação.
- **Perfil** (`perfil.html?id=...`): abas Sobre, Atendimento e Avaliações, com os botões *Mandar mensagem*, *Solicitar atendimento* e *Avaliar*. A solicitação fica pendente até o cuidador aceitar ou recusar nos avisos do Início; ao aceitar, a visita é marcada (aparece no Início e na Agenda) e ele entra na rede de apoio do idoso. Só avalia quem tem ou teve o cuidador na rede.
- **Mensagens** (`mensagens.html`): o idoso ou o familiar toca em *Mandar mensagem* no perfil do cuidador. A primeira mensagem vira um pedido em *Solicitações de mensagem* (menu do cuidador), onde o cuidador lê, aceita ou recusa e responde. Quando ele responde, a família recebe um aviso em qualquer tela, com *Ler e responder*. A família vê as conversas dela na mesma página, com o nome *Mensagens*.

O cuidador vê a busca só para conferir como o próprio perfil aparece; o que ele escreve sobre o próprio trabalho é editado em *Meu perfil* (`perfil-linha-do-tempo`, rota `/conta`).

## Dados

Sem uma conexão configurada, a API lê e grava o `db.json` desta pasta. Para usar MongoDB, copie `.env.example` para `.env` e configure a URI e o nome do banco; as coleções globais (`usuarios`, `cuidadores`, `clientes`, `avaliacoes`...) são criadas pelo `npm run seed` de `inicio/server`. Nunca envie o `.env` ao GitHub.

O nome do profissional vem de `usuarios`, os dados profissionais de `cuidadores` e as avaliações de `avaliacoes`. Informações de login não são retornadas.

## API (`servidor.js`)

Todas, menos `/api/saude`, exigem a sessão (cookie assinado conferido com `Codigo/auth`).

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/saude` | `{ ok: true }` |
| GET | `/api/cuidadores` | lista com resumo para busca e filtros |
| GET | `/api/cuidadores/:id` | perfil completo, com avaliações |
| POST | `/api/cuidadores/:id/avaliacoes` | `{ nota 1–5, comentario }` |
| GET/PUT | `/api/cuidadores/eu` | o cuidador lê e salva o que escreveu sobre o próprio trabalho |
| GET | `/api/idosos` | idosos que podem receber atendimento |
| POST | `/api/solicitacoes` | `{ cuidadorId, idosoId, servico, data, horaInicio, horaFim, mensagem }` |
| GET/POST | `/api/conversas` | conversas da pessoa / a família manda mensagem a um cuidador (entra na conversa aberta, se houver) |
| POST | `/api/conversas/:id/resposta`, `/mensagens`, `/lida` | o cuidador aceita ou recusa; manda mensagem; marca como lida |
| GET | `/api/conversas/:id/foto` | foto de quem escreveu pela família |

## Arquivos

- `src/App.jsx`: escolhe a página pelo endereço (busca, perfil ou mensagens).
- `src/Lista.jsx`, `src/Perfil.jsx`, `src/Mensagens.jsx`: as três páginas.
- `src/api.js` e `src/textos.js`: chamadas à API e textos de serviços e dias.
- `src/cuidadores.css`: estilos da tela (o resto vem de `design-system/`).
- `servidor.js`: API em JSON ou MongoDB (também usada pelo `Codigo/servidor-unico`).
- `db.json`: dados de exemplo do grupo.
- `vite.config.js`: porta 5178 e encaminhamento de `/api` à porta 3006.

Para compilar: `npm run build`. Para testar a compilação, mantenha a API ligada e execute `npm run preview`.
