import { Router } from 'express';
import { exigirPapel } from '../../../../auth/express.js';
import { criarLimite } from '../../../../auth/limite.js';
import { situacao, usarCodigoDoIdoso } from '../servicos/vinculo.js';
import { ErroHttp } from '../validacao.js';

/* Tela Vincular: GET mostra o código e a rede (idoso) ou os idosos acompanhados (familiar e cuidador);
   POST { codigo } é o familiar ou o cuidador usando o código do idoso. */
export function rotasVinculo(repo) {
  const r = Router();
  const tentativas = criarLimite(10);

  r.get('/', async (req, res) => {
    res.json(await situacao(repo, req));
  });

  r.post('/', exigirPapel(['cliente', 'cuidador']), async (req, res) => {
    if (tentativas.estourou(req.usuario.id)) throw new ErroHttp(429, 'Muitas tentativas. Espere alguns minutos');
    tentativas.contar(req.usuario.id);
    const idoso = await usarCodigoDoIdoso(repo, req, req.body?.codigo);
    tentativas.zerar(req.usuario.id);
    res.status(201).json({ ...(await situacao(repo, req)), idosoNovo: { id: idoso.id, nome: idoso.nome } });
  });

  return r;
}
