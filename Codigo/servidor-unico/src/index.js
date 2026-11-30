/* Servidor único do AcessaMob: as 7 APIs num processo só.

   Por quê: no Render gratuito cada serviço dorme depois de 15 minutos parado e leva de 20 a 50 s
   para acordar. Com 7 serviços, quem navegava pelo site esperava várias vezes, uma por API.
   Aqui elas acordam juntas, e um serviço só cabe nas 750 horas gratuitas por mês para ficar
   acordado o tempo todo (.github/workflows/manter-acordado.yml).

   Cada API continua na sua pasta, com as suas dependências; aqui só são montadas em prefixos:
   /inicio, /agenda, /cadastro, /tarefas, /medicamentos, /cuidadores e /perfil
   (a Vercel repassa /srv/<api>/... para cá, ver vercel.json). Cada API sozinha continua
   rodando como antes (npm start / npm run api na pasta dela). */
import express from 'express';

const PORTA = Number(process.env.PORT) || 3010;
const URI = process.env.MONGODB_URI;

if (!URI) {
  console.error('Defina MONGODB_URI (a string do Atlas). Veja Codigo/HOSPEDAGEM.md.');
  process.exit(1);
}

/* a mesma string do Atlas, apontando para o banco pedido */
function comBanco(uri, banco) {
  return uri.replace(/^(mongodb(?:\+srv)?:\/\/[^/?]+)(\/[^?]*)?(\?.*)?$/, (_, base, _caminho, busca = '') => `${base}/${banco}${busca}`);
}

const PRINCIPAL = process.env.MONGODB_DB || 'acessamob';
const URI_PRINCIPAL = comBanco(URI, PRINCIPAL);
const URI_PERFIL = process.env.MONGODB_URI_PERFIL || comBanco(URI, 'acessamob_perfil');

/* medicamentos e cuidadores leem o ambiente ao carregar */
process.env.MONGODB_URI = URI_PRINCIPAL;
process.env.MONGODB_DB = PRINCIPAL;
process.env.MONGODB_DB_PRINCIPAL ||= PRINCIPAL;

const { carregarSegredo } = await import('../../auth/sessao.js');
/* falha já na partida se faltar AUTH_SECRET */
carregarSegredo();

/* como montar cada API: devolve um app do Express ou um tratador (req, res) */
const APIS = {
  async inicio() {
    const { criarRepositorio } = await import('../../inicio/server/src/repositorios/index.js');
    const { criarApp } = await import('../../inicio/server/src/app.js');
    const repo = criarRepositorio({ MONGODB_URI: URI_PRINCIPAL, MONGODB_DB: PRINCIPAL });
    await repo.conectar();
    return criarApp(repo);
  },
  async agenda() {
    const { criarRepositorio } = await import('../../agenda/server/src/repositorios/index.js');
    const { criarApp } = await import('../../agenda/server/src/app.js');
    const repo = criarRepositorio({ MONGODB_URI: URI_PRINCIPAL, MONGODB_DB: PRINCIPAL });
    await repo.conectar();
    return criarApp(repo);
  },
  async cadastro() {
    const { conectar, criarApp } = await import('../../cadastro-medicamentos/server/src/app.js');
    console.log('cadastro: banco', (await conectar(URI_PRINCIPAL, PRINCIPAL)).connection.name);
    return criarApp();
  },
  async tarefas() {
    const { conectar, criarApp } = await import('../../tarefas/server/src/app.js');
    console.log('tarefas: banco', (await conectar(URI_PRINCIPAL, PRINCIPAL)).connection.name);
    return criarApp();
  },
  async medicamentos() {
    return (await import('../../medicamentos/servidor.js')).montar();
  },
  async cuidadores() {
    return (await import('../../cuidadores/servidor.js')).montar();
  },
  async perfil() {
    const { conectarBanco } = await import('../../perfil-linha-do-tempo/backend/src/config/db.js');
    await conectarBanco(URI_PERFIL);
    return (await import('../../perfil-linha-do-tempo/backend/src/app.js')).default;
  },
};

/* estado de cada uma, para /api/saude */
const situacao = Object.fromEntries(Object.keys(APIS).map((nome) => [nome, 'iniciando']));

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.get('/api/saude', (req, res) => {
  const pronta = Object.values(situacao).every((s) => s === 'pronta');
  res.json({ ok: true, pronta, apis: situacao });
});

/* todas sobem ao mesmo tempo; a porta abre logo, e quem chega antes espera a API ficar pronta */
const prontas = {};
for (const [nome, montar] of Object.entries(APIS)) {
  const inicio = Date.now();
  const pronta = montar().then(
    (tratador) => {
      situacao[nome] = 'pronta';
      console.log(`${nome}: pronta em ${Date.now() - inicio} ms`);
      return tratador;
    },
    (erro) => {
      situacao[nome] = 'falhou';
      console.error(`${nome}: não iniciou:`, erro);
      return null;
    },
  );

  prontas[nome] = pronta;
  app.use('/' + nome, encaminhar(pronta));
}

function encaminhar(pronta) {
  return async (req, res, next) => {
    const tratador = await pronta;
    if (!tratador) {
      res.status(503).json({ erro: 'Esta parte do sistema não iniciou. Tente de novo em alguns minutos.' });
      return;
    }
    /* No Express 5, req.query é um getter do protótipo. As APIs em Express 4 (tarefas, cadastro,
       perfil) trocam o protótipo do req e perdiam o query (?idosoId=...). Fica como propriedade própria. */
    const query = req.query;
    Object.defineProperty(req, 'query', { value: query, writable: true, configurable: true, enumerable: true });
    tratador(req, res, next);
  };
}

/* compatibilidade: este serviço era só a API do início, com as rotas na raiz (/api/...) */
app.use(encaminhar(prontas.inicio));

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

const servidor = app.listen(PORTA, () => {
  console.log(`Servidor único do AcessaMob em http://localhost:${PORTA} (APIs em /inicio, /agenda, /cadastro, /tarefas, /medicamentos, /cuidadores e /perfil)`);
});

function encerrar() {
  servidor.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);
