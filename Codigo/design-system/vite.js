/* Configuração do Vite que liga uma tela ao design system (Codigo/design-system).
   Uso no vite.config.js de cada tela:
     import { comDesignSystem } from '../design-system/vite.js';
     export default defineConfig(comDesignSystem({ plugins: [react()], server: {...} }));
   - "@ds/..." aponta para esta pasta (ex.: import Shell from '@ds/Shell.jsx');
   - dedupe faz os componentes daqui usarem o React da própria tela;
   - fs.allow deixa o servidor de desenvolvimento ler arquivos de Codigo/, fora da pasta da tela;
   - todas as telas recebem o ícone da aba (o logo), as fontes e a descrição do site. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const pasta = fileURLToPath(new URL('.', import.meta.url));
/* Codigo/: o design system e o db.json global (algumas telas leem o db.json direto) */
const codigo = fileURLToPath(new URL('..', import.meta.url));

const DESCRICAO = 'Cuidados, remédios, agenda e rede de apoio da pessoa idosa em um só lugar.';

/* Satoshi (Fontshare, variável de 300 a 900) em tudo: títulos, interface e texto.
   Gelasio itálico (Google Fonts, mesmas medidas da Georgia) só nas palavras de destaque dos títulos. */
const SATOSHI = 'https://api.fontshare.com/v2/css?f[]=satoshi@1&display=swap';
const DESTAQUE = 'https://fonts.googleapis.com/css2?family=Gelasio:ital,wght@1,400;1,500&display=swap';

/* no computador (npm run dev), como no site publicado: /srv/<api>/api/... vai para a API daquela tela
   (usado por navegacao.js urlApiDe: o aviso de mensagens e a Linha do tempo) */
const repassar = (nome, porta) => ({
  ['/srv/' + nome]: { target: 'http://127.0.0.1:' + porta, rewrite: (caminho) => caminho.replace('/srv/' + nome, '') },
});
const PROXY_APIS = { ...repassar('inicio', 3001), ...repassar('cuidadores', 3006) };

function cabecalhoComum() {
  const logo = readFileSync(new URL('./assets/logo-acessamob.png', import.meta.url));
  let base = '/';
  return {
    name: 'acessamob-cabecalho',
    configResolved(c) { base = c.base; },
    configureServer(servidor) {
      servidor.middlewares.use('/favicon.png', (req, res) => res.setHeader('Content-Type', 'image/png').end(logo));
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'favicon.png', source: logo });
    },
    transformIndexHtml() {
      return [
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://api.fontshare.com' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://cdn.fontshare.com', crossorigin: '' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'stylesheet', href: SATOSHI }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'stylesheet', href: DESTAQUE }, injectTo: 'head' },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#f3f6f4' }, injectTo: 'head' },
        { tag: 'link', attrs: { rel: 'icon', type: 'image/png', href: base + 'favicon.png' }, injectTo: 'head' },
        { tag: 'meta', attrs: { name: 'description', content: DESCRICAO }, injectTo: 'head' },
      ];
    },
  };
}

export function comDesignSystem(config = {}) {
  return {
    ...config,
    plugins: [...(config.plugins || []), cabecalhoComum()],
    resolve: {
      ...(config.resolve || {}),
      alias: { ...(config.resolve?.alias || {}), '@ds': pasta },
      dedupe: ['react', 'react-dom'],
    },
    server: {
      ...(config.server || {}),
      fs: { ...(config.server?.fs || {}), allow: ['.', codigo] },
      proxy: { ...(config.server?.proxy || {}), ...PROXY_APIS },
    },
    preview: {
      ...(config.preview || {}),
      proxy: { ...(config.preview?.proxy || {}), ...PROXY_APIS },
    },
  };
}
