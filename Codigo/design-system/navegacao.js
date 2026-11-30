/* Endereços das telas e das APIs do AcessaMob — arquivo único, usado por todas as telas
   (antes havia uma cópia igual em cada módulo).
   Três jeitos de rodar:
   - no computador (localhost): cada tela no seu servidor do Vite (portas em Codigo/README.md);
   - site único (Codigo/build-unificado.mjs, deploy único na Vercel): todas as telas no mesmo
     endereço, em /inicio/, /agenda/..., e as APIs em /srv/<api>/, repassadas ao Render;
   - um projeto por tela: acessamob-<tela>.vercel.app e APIs em acessamob-<api>-api.onrender.com.
   As variáveis VITE_URL_* e VITE_API_URL, se definidas, têm prioridade. */
const env = import.meta.env;

export const LOCAL = ['localhost', '127.0.0.1'].includes(window.location.hostname);
export const SITE_UNICO = env.VITE_SITE_UNICO === '1';

/* porta local, nome do projeto separado e caminho no site único */
function tela(porta, nome, pasta, caminho = '/') {
  if (SITE_UNICO) return '/' + pasta + caminho;
  return LOCAL ? 'http://localhost:' + porta + caminho : 'https://acessamob-' + nome + '.vercel.app' + caminho;
}

export const TELAS = {
  site: env.VITE_URL_SITE || (SITE_UNICO ? '/' : tela(5181, 'site', 'site')),
  boasVindas: env.VITE_URL_BOAS_VINDAS || tela(5180, 'boas-vindas', 'boas-vindas'),
  inicio: env.VITE_URL_HOMEPAGE || tela(5173, 'inicio', 'inicio'),
  agenda: env.VITE_URL_AGENDA || tela(5174, 'agenda', 'agenda'),
  medicamentos: env.VITE_URL_MEDICAMENTOS || tela(5177, 'medicamentos', 'medicamentos'),
  cadastroMedicamentos: env.VITE_URL_CADASTRO_MEDICAMENTOS || tela(5175, 'cadastro', 'cadastro-medicamentos'),
  tarefas: env.VITE_URL_TAREFAS || tela(5176, 'tarefas', 'tarefas'),
  linhaDoTempo: env.VITE_URL_LINHA_DO_TEMPO || tela(5179, 'perfil', 'idoso', '/linha-do-tempo'),
  cuidadores: env.VITE_URL_CUIDADORES || tela(5178, 'cuidadores', 'cuidadores'),
  perfis: env.VITE_URL_PERFIS || tela(5179, 'perfil', 'idoso', '/perfil'),
  /* Meu perfil: a conta do familiar e do cuidador (o idoso usa o Perfil dele) */
  conta: env.VITE_URL_CONTA || tela(5179, 'perfil', 'idoso', '/conta'),
};

/* tela Vincular (idoso e cuidador ligados por código), dentro das boas-vindas */
TELAS.vincular = TELAS.boasVindas + '?vincular=1';
/* cuidador: escolha de quem vai cuidar agora, logo depois de entrar */
TELAS.escolher = TELAS.boasVindas + '?escolher=1';
/* mensagens entre a família e o cuidador (para o cuidador: Solicitações de mensagem), dentro da tela de cuidadores */
TELAS.mensagens = env.VITE_URL_MENSAGENS || TELAS.cuidadores.replace(/\/?$/, '/') + 'mensagens.html';

/* endereço base da API de cada tela; localmente fica vazio ou no localhost, como antes */
export function urlApi(nome, local = '') {
  if (env.VITE_API_URL) return env.VITE_API_URL;
  if (SITE_UNICO) return '/srv/' + nome;
  return LOCAL ? local : 'https://acessamob-' + nome + '-api.onrender.com';
}

/* API de outra tela, chamada fora dela (o aviso de mensagens em todas as telas, a Linha do tempo lendo o Início).
   No computador cada tela só repassa /api para a própria API; /srv/<nome> é repassado pelo design-system/vite.js,
   como no site publicado. */
export function urlApiDe(nome) {
  if (LOCAL && !SITE_UNICO && !env.VITE_API_URL) return '/srv/' + nome;
  return urlApi(nome);
}

/* Acorda o servidor das APIs (no Render gratuito ele dorme depois de 15 min parado e leva
   uns 30 s para acordar). A página inicial e as boas-vindas chamam isto ao abrir, para o
   servidor ir acordando enquanto a pessoa lê ou digita o login. Não espera nem trata a resposta. */
export function acordarServidor() {
  if (LOCAL && !SITE_UNICO) return;
  fetch(urlApi('inicio') + '/api/saude', { cache: 'no-store' }).catch(() => {});
}
