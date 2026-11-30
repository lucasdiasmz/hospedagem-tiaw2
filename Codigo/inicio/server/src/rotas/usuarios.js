import { Router } from 'express';
import { estaVinculado, idososDoUsuario, membrosDaRede } from '../../../../auth/acesso.js';
import {
  apagarFotoUsuario, fotoDaConta, fotoDoUsuario, lerFotoUsuario, salvarFotoUsuario, validarFoto,
} from '../servicos/foto.js';
import { ErroHttp, validarTexto } from '../validacao.js';

const RE_TELEFONE = /^[1-9]{2}(9\d{8}|[2-5]\d{7})$/;

/* A conta de quem está logado (tela "Meu perfil"): dados, foto e a foto de outras pessoas da rede. */
export function rotasUsuarios(repo) {
  const r = Router();

  async function eu(req) {
    const usuario = await repo.buscar('usuarios', req.usuario.id);
    const { senhaHash, versaoSessao, ...dados } = usuario;
    return {
      ...dados, perfil: req.perfil, papel: req.papel, vinculado: await estaVinculado(repo, req.usuario, req.perfil),
      foto: fotoDoUsuario(usuario),
      fotoIdoso: await fotoDaConta(repo, req.usuario, req.perfil, req.papel),
    };
  }

  r.get('/eu', async (req, res) => {
    res.json(await eu(req));
  });

  /* nome e telefone (o e-mail é o login e não muda por aqui) */
  r.patch('/eu', async (req, res) => {
    const corpo = req.body || {};
    const mudanca = {};
    if (corpo.nome !== undefined) mudanca.nome = validarTexto(corpo.nome, 'Nome', 80);
    if (corpo.telefone !== undefined) {
      const telefone = String(corpo.telefone).replace(/\D/g, '');
      if (!RE_TELEFONE.test(telefone)) throw new ErroHttp(400, 'Confira o telefone, com DDD');
      mudanca.telefone = String(corpo.telefone).trim().slice(0, 20);
    }
    if (Object.keys(mudanca).length) await repo.atualizar('usuarios', req.usuario.id, mudanca);
    res.json(await eu(req));
  });

  r.put('/eu/foto', async (req, res) => {
    res.json(await salvarFotoUsuario(repo, req.usuario, validarFoto(req.body?.foto)));
  });

  r.delete('/eu/foto', async (req, res) => {
    await apagarFotoUsuario(repo, req.usuario);
    res.status(204).end();
  });

  /* a foto de alguém: a própria, a de um cuidador (perfil profissional, aparece na busca de
     Cuidadores) ou a de quem está na mesma rede de apoio */
  r.get('/:usuarioId/foto', async (req, res) => {
    const alvo = req.params.usuarioId;
    let pode = alvo === req.usuario.id || (await repo.buscar('usuarios', alvo))?.tipo === 'cuidador';
    if (!pode) {
      for (const idoso of await idososDoUsuario(repo, req.usuario)) {
        if ((await membrosDaRede(repo, idoso)).some((m) => m.id === alvo)) {
          pode = true;
          break;
        }
      }
    }
    const foto = pode && await lerFotoUsuario(repo, alvo);
    if (!foto) throw new ErroHttp(404, 'Sem foto');
    res.set('Cache-Control', 'private, max-age=31536000, immutable');
    res.type(foto.tipo).send(Buffer.from(foto.dados, 'base64'));
  });

  return r;
}
