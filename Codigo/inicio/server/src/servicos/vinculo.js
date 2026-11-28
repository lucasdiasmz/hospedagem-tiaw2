import { randomInt } from 'node:crypto';
import { estaVinculado, idososDoUsuario, idososLigados } from '../../../../auth/acesso.js';
import { ErroHttp } from '../validacao.js';

/* Vínculo idoso–cuidador. Cada cuidador tem um código fixo (o mesmo para todos os idosos que
   ele atende), que aparece na tela Vincular dele. O idoso digita esse código na tela Vincular
   dele, e os dois passam a usar o resto do AcessaMob. */

/* sem 0/O, 1/I/L: o código é ditado por telefone e digitado por idosos (igual aos convites) */
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const limparCodigo = (codigo) => String(codigo).toUpperCase().replace(/[^A-Z0-9]/g, '');
const mostrar = (codigo) => codigo.slice(0, 4) + '-' + codigo.slice(4);

/* o código do cuidador, criado no cadastro ou, para contas antigas, na primeira visita */
export async function codigoDoCuidador(repo, cuidador) {
  if (cuidador.codigoVinculo) return mostrar(cuidador.codigoVinculo);
  for (;;) {
    const codigo = Array.from({ length: 8 }, () => LETRAS[randomInt(LETRAS.length)]).join('');
    if ((await repo.listar('cuidadores', { codigoVinculo: codigo })).length) continue;
    await repo.atualizar('cuidadores', cuidador.id, { codigoVinculo: codigo });
    cuidador.codigoVinculo = codigo;
    return mostrar(codigo);
  }
}

async function nomeDoCuidador(repo, cuidadorId) {
  const cuidador = await repo.buscar('cuidadores', cuidadorId);
  const usuario = cuidador && await repo.buscar('usuarios', cuidador.usuarioId);
  return usuario?.nome || 'Cuidador(a)';
}

/* dados básicos do cuidador, já com os rótulos dos catálogos, para a tela Vincular */
async function dadosDoCuidador(repo, usuario, cuidador) {
  const cat = await repo.buscarCatalogos();
  const rotulo = (lista, chave, valor) => lista?.find((x) => x[chave] === valor)?.rotulo || valor;
  const disp = cuidador.disponibilidade || {};
  return {
    nome: usuario.nome,
    telefone: usuario.telefone || '',
    experiencia: rotulo(cat.faixasExperiencia, 'valor', cuidador.experiencia) || '',
    servicos: (cuidador.servicos || []).map((s) => rotulo(cat.servicos, 'id', s)),
    dias: disp.dias || [],
    inicio: disp.inicio || '',
    fim: disp.fim || '',
  };
}

/* o que a tela Vincular mostra para quem está logado */
export async function situacao(repo, quem) {
  const { usuario, perfil, papel } = quem;
  const vinculado = await estaVinculado(repo, usuario, perfil);
  if (papel === 'cuidador') {
    const idosos = await idososDoUsuario(repo, usuario);
    return {
      papel,
      vinculado,
      codigo: await codigoDoCuidador(repo, perfil),
      idosos: idosos.map((i) => ({ id: i.id, nome: i.nome })),
      dados: await dadosDoCuidador(repo, usuario, perfil),
    };
  }
  if (papel === 'idoso') {
    const cuidadores = new Map();
    for (const idoso of await idososLigados(repo, usuario, perfil)) {
      for (const v of await repo.listar('vinculos', { idosoId: idoso.id, ativo: true })) {
        if (v.cuidadorId && !cuidadores.has(v.cuidadorId)) {
          cuidadores.set(v.cuidadorId, { id: v.cuidadorId, nome: await nomeDoCuidador(repo, v.cuidadorId) });
        }
      }
    }
    return { papel, vinculado, cuidadores: [...cuidadores.values()] };
  }
  return { papel, vinculado };
}

/* o idoso usa o código do cuidador: o cuidador entra na rede do idoso */
export async function usarCodigoDoCuidador(repo, quem, codigo) {
  const limpo = limparCodigo(codigo);
  if (limpo.length !== 8) throw new ErroHttp(400, 'O código tem 8 letras e números');
  const [cuidador] = await repo.listar('cuidadores', { codigoVinculo: limpo });
  if (!cuidador) throw new ErroHttp(400, 'Código não encontrado. Confira com o seu cuidador');

  const idosos = await idososLigados(repo, quem.usuario, quem.perfil);
  if (!idosos.length) throw new ErroHttp(400, 'Sua conta ainda não tem os seus dados de idoso');

  for (const idoso of idosos) {
    const [existente] = await repo.listar('vinculos', { idosoId: idoso.id, cuidadorId: cuidador.id, ativo: true });
    if (existente) continue;
    await repo.inserir('vinculos', {
      idosoId: idoso.id,
      cuidadorId: cuidador.id,
      funcao: 'Cuidador(a)',
      turno: '',
      ativo: true,
      origemAgendamentoId: null,
    });
  }
  return { cuidador: await nomeDoCuidador(repo, cuidador.id) };
}
