import { Router } from 'express';
import { exigirPapel } from '../../../../auth/express.js';
import { criarLimite } from '../../../../auth/limite.js';
import { situacao, usarCodigoDoCuidador } from '../servicos/vinculo.js';
import { ErroHttp } from '../validacao.js';

/* Tela Vincular: GET mostra o código (cuidador) ou os cuidadores ligados (idoso);
   POST { codigo } é o idoso usando o código do cuidador. */
export function rotasVinculo(repo) {
  const r = Router();
  const tentativas = criarLimite(10);

  r.get('/', async (req, res) => {
    res.json(await situacao(repo, req));
  });

  r.post('/', exigirPapel(['idoso']), async (req, res) => {
    if (tentativas.estourou(req.usuario.id)) throw new ErroHttp(429, 'Muitas tentativas. Espere alguns minutos');
    tentativas.contar(req.usuario.id);
    const { cuidador } = await usarCodigoDoCuidador(repo, req, req.body?.codigo);
    tentativas.zerar(req.usuario.id);
    res.status(201).json({ ...(await situacao(repo, req)), cuidadorNovo: cuidador });
  });

  return r;
}
