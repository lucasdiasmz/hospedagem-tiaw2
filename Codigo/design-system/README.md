# Design system do AcessaMob

Pasta compartilhada por todas as telas. Antes, cada módulo tinha sua cópia do menu, dos ícones,
do aviso (toast), do diálogo, do `navegacao.js` e cerca de 1.200 linhas de CSS próprias. Agora
o que é comum mora aqui, e cada tela guarda só o que é dela.

## O que tem aqui

| Arquivo | Para quê |
|---|---|
| `acessamob.css` | Tokens (cores, tipografia, espaços, cantos), base, estrutura da tela e componentes: `.btn`, `.card`, `.campo`, `.pilula`, `.segmentado`, `.tag`, `.estado`, `.dialogo`, `.toast`, `.fab`, régua do dia. Mobile-first. |
| `Shell.jsx` | Estrutura de toda tela: barra do topo + abas de baixo no celular, menu lateral claro, em grupos, no computador (≥ 1024 px), folha "Mais" com as outras telas, atalhos e acessibilidade. |
| `Acessibilidade.jsx` | "Letra maior" e "Modo escuro": linhas com chave no menu, botões nas boas-vindas (`compacta`). |
| `Componentes.jsx` | `PaginaTopo` (título da tela), `Estado` (carregando / vazio / erro) e `ReguaDoDia`. |
| `Dialogo.jsx` | `<dialog>` nativo: folha que sobe no celular, centralizado no computador; Esc, foco preso, botão fechar. |
| `Toast.jsx` | Aviso rápido de confirmação ou erro. |
| `Conversas.jsx` | Mensagens entre a família e o cuidador: a lista (buscada de 30 em 30 s, uma busca por página), a janela de conversa e o aviso que aparece em qualquer tela quando o cuidador responde. |
| `Icones.jsx` | Todos os ícones (grade 24, traço 1.8). |
| `Logo.jsx` | A logo verde-mata no tema claro e a versão menta no modo escuro. |
| `Retrato.jsx` | Foto de perfil do idoso (ou as iniciais), no menu, na escolha de quem cuidar, no perfil e na rede. |
| `ilustracoes.js` | Os objetos 3D e a foto da família, os mesmos da página inicial. |
| `navegacao.js` | Endereços das telas e das APIs (antes havia 8 cópias iguais). |
| `permissoes.js` | O que cada perfil (idoso, familiar, cuidador) vê e pode fazer; a tabela está em `Codigo/README.md`. |
| `preferencias.js` | Letra maior, modo escuro e o perfil escolhido nas boas-vindas; valem em todas as telas. |
| `sessao.js` | Sessão no navegador: chamadas com o cookie de login, sair, vínculo e a pessoa escolhida. |
| `telefone.js` | Telefone brasileiro com DDD nos campos de todas as telas. |
| `vite.js` | Liga uma tela a esta pasta (`@ds/...`) e põe as fontes, o ícone da aba e a descrição em todas. |
| `assets/` | Logo para fundo claro (`logo-acessamob.png`) e escuro (`-claro.png`), a foto da entrada e as ilustrações. |

## Como uma tela usa

```js
// vite.config.js
import { comDesignSystem } from '../design-system/vite.js';
export default defineConfig(comDesignSystem({ plugins: [react()], server: { port: 5173 } }));

// main.jsx — nesta ordem
import '@ds/preferencias.js';
import '@ds/acessamob.css';
import './styles/minha-tela.css';

// App.jsx
import Shell from '@ds/Shell.jsx';
<Shell tela="agenda" usuario={usuario} atalhos={[{ rotulo: 'Novo', Icone: IconeMais, aoClicar }]}>
  <PaginaTopo titulo="Agenda" subtitulo="..." />
  ...
</Shell>
```

Ids de `tela`: `inicio`, `agenda`, `medicamentos`, `tarefas`, `linha-do-tempo`, `cuidadores`, `perfis`
(Perfil do idoso), `vincular`, `mensagens` e `conta` (Meu perfil).

## Regras do visual

- **Identidade:** logo, nome, slogan "Mais cuidado, todos os dias.", verde-mata `#16463d` na ação e
  `#113c34` no item escolhido e nos cartões de destaque, menta `#e5ece9`, fonte Satoshi, com Gelasio itálico (`.destaque`) nas palavras de destaque dos títulos. Não mude sem combinar com o grupo.
- **Mobile-first:** escreva o CSS para o celular e use `@media (min-width: ...)` para telas maiores
  (40rem tablet, 64rem computador). No computador, a largura se mede com `@container palco (...)`,
  que conta a letra maior; o layout fica preso à janela e só o que tem `.rolavel` rola por dentro.
- **Toque:** nada clicável menor que 48 px (`var(--toque)`). O público inclui pessoas idosas.
- **Texto e ícones:** em `rem`, para a opção "Letra maior" funcionar. Base de 17 px. Espaços (`--e-*`) em px: não crescem junto.
- **Cor só com função:** verde-mata = ação, verde vivo com o sinal de certo = feito, âmbar = atenção/recusa, vermelho = atraso,
  erro e pedido de ajuda. Cores por tipo de cuidado: `--tipo-medicamento`, `--tipo-consulta`...
- **Assinatura:** a régua do dia (`ReguaDoDia`) mostra o dia de 6h às 22h com cada cuidado no seu
  horário e a agulha do "agora". Usada no Início e em Medicamentos.
- Use os componentes daqui antes de criar um novo; se criar, use só os tokens (`var(--...)`).

## Hospedagem

O build único (`node Codigo/build-unificado.mjs`) já enxerga esta pasta. Num projeto da Vercel por
tela, mantenha marcada a opção *Include files outside of the Root Directory* (vem ligada por padrão).
