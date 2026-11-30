import { idososLigados } from '../../../../auth/acesso.js';
import { ErroHttp } from '../validacao.js';
import { agora } from './tempo.js';

/* Foto de perfil do idoso. A imagem (já reduzida no navegador) fica na coleção "fotos", fora do
   documento do idoso, para não pesar nas listas; o idoso guarda só "fotoEm", que muda a cada troca
   e serve de versão no endereço da imagem (o navegador guarda a foto em cache). */

const FORMATO = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;
/* a tela manda uma foto de até ~256 px: bem menos que isto */
const TAMANHO_MAXIMO = 60000;

export function validarFoto(valor) {
  const partes = typeof valor === 'string' && valor.length <= TAMANHO_MAXIMO && valor.match(FORMATO);
  if (!partes) throw new ErroHttp(400, 'Envie uma foto em JPG, PNG ou WebP de até 40 KB');
  return { tipo: partes[1], dados: partes[2] };
}

export async function salvarFoto(repo, idoso, foto) {
  const [atual] = await repo.listar('fotos', { idosoId: idoso.id });
  if (atual) await repo.atualizar('fotos', atual.id, foto);
  else await repo.inserir('fotos', { idosoId: idoso.id, ...foto });
  const fotoEm = agora();
  await repo.atualizar('idosos', idoso.id, { fotoEm });
  return { fotoEm };
}

export async function apagarFoto(repo, idoso) {
  const [atual] = await repo.listar('fotos', { idosoId: idoso.id });
  if (atual) await repo.remover('fotos', atual.id);
  await repo.atualizar('idosos', idoso.id, { fotoEm: null });
}

export async function lerFoto(repo, idoso) {
  const [foto] = await repo.listar('fotos', { idosoId: idoso.id });
  return foto || null;
}

/* na conta do próprio idoso: { id, fotoEm } do idoso dele, para o menu mostrar a foto */
export async function fotoDaConta(repo, usuario, perfil, papel) {
  if (papel !== 'idoso') return null;
  const [idoso] = await idososLigados(repo, usuario, perfil);
  return idoso ? { id: idoso.id, fotoEm: idoso.fotoEm || null } : null;
}

/* ---------- foto da conta (familiar e cuidador) ---------- */

export async function salvarFotoUsuario(repo, usuario, foto) {
  const [atual] = await repo.listar('fotos', { usuarioId: usuario.id });
  if (atual) await repo.atualizar('fotos', atual.id, foto);
  else await repo.inserir('fotos', { usuarioId: usuario.id, ...foto });
  const fotoEm = agora();
  await repo.atualizar('usuarios', usuario.id, { fotoEm });
  return { fotoEm };
}

export async function apagarFotoUsuario(repo, usuario) {
  const [atual] = await repo.listar('fotos', { usuarioId: usuario.id });
  if (atual) await repo.remover('fotos', atual.id);
  await repo.atualizar('usuarios', usuario.id, { fotoEm: null });
}

export async function lerFotoUsuario(repo, usuarioId) {
  const [foto] = await repo.listar('fotos', { usuarioId });
  return foto || null;
}

/* { usuarioId, fotoEm } para a tela, ou null */
export const fotoDoUsuario = (usuario) => (usuario?.fotoEm ? { usuarioId: usuario.id, fotoEm: usuario.fotoEm } : null);
