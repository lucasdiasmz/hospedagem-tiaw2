/* Rotas desta API, sem abrir porta: server.js (sozinha) e Codigo/servidor-unico usam este arquivo. */
import express from 'express';
import mongoose from 'mongoose';
import { idososDoUsuario, membrosDaRede } from '../../../auth/acesso.js';
import { exigirLogin } from '../../../auth/express.js';
import { repo } from './repo.js';
import rotasTarefas from './routes/tarefasRede.js';

export function criarApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '50kb' }));

  app.get('/saude', (_req, res) => res.json({ ok: true }));

  /* daqui para baixo, só com a sessão (cookie assinado; Codigo/auth) */
  app.use(exigirLogin(repo));
  /* idosos da pessoa, cada um com a sua rede; "eu" diz qual membro é quem está usando */
  app.get('/idosos', async (req, res, next) => {
    try {
      const lista = await idososDoUsuario(repo, req.usuario);
      res.json({
        eu: req.usuario.id,
        idosos: await Promise.all(lista.map(async (i) => ({
          id: i.id, nome: i.nome, apelido: i.apelido || i.nome.split(' ')[0], membros: await membrosDaRede(repo, i),
        }))),
      });
    } catch (e) {
      next(e);
    }
  });
  app.use('/tarefas-rede', rotasTarefas);

  /* qualquer erro não tratado vira uma resposta 500 em JSON */
  app.use((e, _req, res, _next) => {
    console.error(e);
    res.status(500).json({ erro: 'Erro interno do servidor.' });
  });
  return app;
}

/* conexão desta API (cada API tem a própria cópia do mongoose). dbName: o banco principal com
   nome explícito, para não depender de como o endereço do Atlas foi escrito */
export function conectar(uri = process.env.MONGODB_URI, dbName = process.env.MONGODB_DB) {
  return mongoose.connect(uri, dbName ? { dbName } : {});
}
