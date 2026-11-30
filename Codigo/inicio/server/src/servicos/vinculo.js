import { randomInt } from 'node:crypto';
import { estaVinculado, idososDoUsuario, idososLigados, membrosDaRede } from '../../../../auth/acesso.js';
import { ErroHttp } from '../validacao.js';

/* Vínculo pelo código do idoso. Cada idoso tem um código fixo, que aparece na tela Vincular da
   conta dele. Familiares e cuidadores digitam esse código na tela Vincular deles e entram na rede
   do idoso. A conta do idoso só abre o resto do AcessaMob depois que alguém usou o código. */

/* sem 0/O, 1/I/L: o código é ditado por telefone (igual aos convites) */
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const limparCodigo = (codigo) => String(codigo ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const mostrar = (codigo) => codigo.slice(0, 4) + '-' + codigo.slice(4);

/* o código do idoso, criado no cadastro ou, para idosos antigos, na primeira visita */
export async function codigoDoIdoso(repo, idoso) {
  if (idoso.codigoVinculo) return mostrar(idoso.codigoVinculo);
  for (;;) {
    const codigo = Array.from({ length: 8 }, () => LETRAS[randomInt(LETRAS.length)]).join('');
    if ((await repo.listar('idosos', { codigoVinculo: codigo })).length) continue;
    await repo.atualizar('idosos', idoso.id, { codigoVinculo: codigo });
    idoso.codigoVinculo = codigo;
    return mostrar(codigo);
  }
}

/* o idoso dono do código, ou null */
export async function idosoDoCodigo(repo, codigo) {
  const limpo = limparCodigo(codigo);
  if (limpo.length !== 8) return null;
  const [idoso] = await repo.listar('idosos', { codigoVinculo: limpo });
  return idoso || null;
}

/* o que a tela Vincular mostra para quem está logado */
export async function situacao(repo, quem) {
  const { usuario, perfil, papel } = quem;
  const vinculado = await estaVinculado(repo, usuario, perfil);

  /* idoso: o código para passar adiante e quem já está na rede */
  if (papel === 'idoso') {
    const [idoso] = await idososLigados(repo, usuario, perfil);
    if (!idoso) return { papel, vinculado, codigo: null, rede: [] };
    const rede = (await membrosDaRede(repo, idoso)).filter((m) => m.id !== usuario.id);
    return { papel, vinculado, codigo: await codigoDoIdoso(repo, idoso), rede };
  }

  /* familiar e cuidador: os idosos que já acompanham */
  const idosos = await idososDoUsuario(repo, usuario);
  return { papel, vinculado, idosos: idosos.map((i) => ({ id: i.id, nome: i.nome, apelido: i.apelido || '', fotoEm: i.fotoEm || null })) };
}

/* o familiar ou o cuidador usa o código do idoso e entra na rede dele */
export async function usarCodigoDoIdoso(repo, quem, codigo) {
  if (limparCodigo(codigo).length !== 8) throw new ErroHttp(400, 'O código tem 8 letras e números');
  const idoso = await idosoDoCodigo(repo, codigo);
  if (!idoso) throw new ErroHttp(400, 'Código não encontrado. Confira com o idoso');
  await ligarAoIdoso(repo, idoso, quem);
  return idoso;
}

/* cria o vínculo (sem duplicar) de quem usou o código com o idoso */
export async function ligarAoIdoso(repo, idoso, { perfil, papel }) {
  const cuidador = papel === 'cuidador';
  if (!cuidador && idoso.clienteId === perfil.id) throw new ErroHttp(400, 'Este código é da sua própria conta');
  const campo = cuidador ? 'cuidadorId' : 'clienteId';
  const [existente] = await repo.listar('vinculos', { idosoId: idoso.id, [campo]: perfil.id, ativo: true });
  if (existente) return existente;
  return repo.inserir('vinculos', {
    idosoId: idoso.id,
    [campo]: perfil.id,
    funcao: cuidador ? 'Cuidador(a)' : 'Familiar',
    turno: '',
    ativo: true,
    origemAgendamentoId: null,
  });
}
