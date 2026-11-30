import { Router } from 'express';
import { exigirPapel } from '../../../../auth/express.js';
import { registroDe } from '../servicos/agenda.js';
import { agora } from '../servicos/tempo.js';
import { atualizarRemedio, criarRemedio, pausarRemedio } from '../servicos/remedioDaAgenda.js';
import {
  DIAS_SEMANA, ErroHttp, validarBooleano, validarCorpo, validarData, validarHora,
  validarLista, validarOpcao, validarTexto, validarTextoOpcional,
} from '../validacao.js';

const FREQUENCIAS = ['diaria', 'semanal'];
/* o cuidador marca remédios e anotações; o resto da agenda é do familiar */
export const TIPOS_DO_CUIDADOR = ['medicamento', 'anotacao'];

/* null (não repete) ou { frequencia: 'diaria' | 'semanal', diasSemana: [...] } */
function validarRecorrencia(valor) {
  if (valor === null) return null;
  if (typeof valor !== 'object' || Array.isArray(valor)) throw new ErroHttp(400, 'Recorrência inválida');
  const frequencia = validarOpcao(valor.frequencia, FREQUENCIAS, 'Frequência');
  if (frequencia === 'diaria') return { frequencia, diasSemana: [...DIAS_SEMANA] };
  const dias = validarLista(valor.diasSemana, 'Dias da semana', (d) => validarOpcao(d, DIAS_SEMANA, 'Dia'));
  return { frequencia, diasSemana: DIAS_SEMANA.filter((d) => dias.includes(d)) };
}

/* { ativo: boolean, minutosAntes: 0 a 10080 (uma semana) } */
function validarLembrete(valor) {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) throw new ErroHttp(400, 'Lembrete inválido');
  const ativo = validarBooleano(valor.ativo, 'Lembrete ativo');
  const minutos = valor.minutosAntes ?? 0;
  if (!Number.isInteger(minutos) || minutos < 0 || minutos > 10080) {
    throw new ErroHttp(400, 'Minutos do lembrete devem ser de 0 a 10080');
  }
  return { ativo, minutosAntes: ativo ? minutos : 0 };
}

/* regras de um evento da agenda; tipos e status vêm dos catálogos */
function regras(cat) {
  return {
    tipo: { validar: (v) => validarOpcao(v, cat.tiposEvento.map((t) => t.id), 'Tipo') },
    data: { validar: validarData },
    horario: { validar: (v) => validarHora(v) },
    titulo: { validar: (v) => validarTexto(v, 'Título', 80) },
    subtitulo: { validar: (v) => validarTextoOpcional(v, 'Detalhe', 80), padrao: '' },
    status: { validar: (v) => validarOpcao(v, cat.statusEvento.map((s) => s.id), 'Status'), padrao: 'confirmado' },
    recorrencia: { validar: validarRecorrencia, padrao: null },
    lembrete: { validar: validarLembrete, padrao: { ativo: false, minutosAntes: 0 } },
  };
}

/* CRUD de /api/idosos/:idosoId/eventos (coleção eventosAgenda); o acesso ao idoso já foi checado */
export function rotasEventos(repo) {
  const r = Router({ mergeParams: true });

  async function doIdoso(req) {
    const evento = await repo.buscar('eventosAgenda', req.params.id);
    if (!evento || evento.idosoId !== req.idoso.id) throw new ErroHttp(404, 'Compromisso não encontrado');
    return evento;
  }

  r.get('/', async (req, res) => {
    const eventos = await repo.listar('eventosAgenda', { idosoId: req.idoso.id });
    res.json(eventos.sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario)));
  });

  r.get('/:id', async (req, res) => {
    res.json(await doIdoso(req));
  });

  function conferirTipoDoCuidador(req, tipo) {
    if (req.papel === 'cuidador' && tipo !== undefined && !TIPOS_DO_CUIDADOR.includes(tipo)) {
      throw new ErroHttp(403, 'O cuidador adiciona só remédios e anotações');
    }
  }

  /* o cuidador edita e apaga o que ele mesmo marcou */
  const doCuidador = (req, evento) => req.papel === 'cuidador' && evento.criadoPor === req.usuario.id;

  /* concluir ou reabrir na agenda vale também no Início, que lê os registros do dia.
     Só para o que não se repete: num repetido a situação é de cada dia. */
  async function registrarNoDia(req, evento) {
    const r = evento.recorrencia ? null : registroDe(evento, evento.data);
    if (!r) return;
    const chave = { idosoId: req.idoso.id, ...r };
    if (evento.status === 'concluido') {
      await repo.salvarRegistro(chave, { status: 'feito', horarioRegistro: agora().slice(11, 16), registradoPor: req.usuario.id });
      return;
    }
    const [registro] = await repo.listar('registros', chave);
    if (registro?.status !== 'feito') return;
    if (registro.horarioAdiado) await repo.atualizar('registros', registro.id, { status: null, horarioRegistro: null, registradoPor: null });
    else await repo.remover('registros', registro.id);
  }

  /* compromisso criado pela agenda não tem cadastro de origem (origem: null) */
  r.post('/', exigirPapel(['cliente', 'cuidador']), async (req, res) => {
    const dados = validarCorpo(req.body || {}, regras(await repo.buscarCatalogos()));
    conferirTipoDoCuidador(req, dados.tipo);
    /* "Medicamento" na agenda vira um remédio em Medicamentos (servicos/remedioDaAgenda.js) */
    const remedio = dados.tipo === 'medicamento' ? await criarRemedio(repo, req.idoso.id, dados, req.usuario.id) : null;
    const evento = await repo.inserir('eventosAgenda', {
      idosoId: req.idoso.id, ...dados, origem: remedio ? { colecao: 'medicamentos', id: remedio.id } : null, criadoPor: req.usuario.id,
    });
    res.status(201).json(evento);
  });

  /* o familiar edita tudo; o cuidador edita o que marcou e, no resto, só muda a situação */
  r.patch('/:id', exigirPapel(['cliente', 'cuidador']), async (req, res) => {
    const evento = await doIdoso(req);
    const mudanca = validarCorpo(req.body || {}, regras(await repo.buscarCatalogos()), true);
    if (req.papel === 'cuidador') {
      if (doCuidador(req, evento)) conferirTipoDoCuidador(req, mudanca.tipo);
      else if (Object.keys(mudanca).some((c) => c !== 'status')) {
        throw new ErroHttp(403, 'Só o familiar pode editar o compromisso');
      }
    }
    const atualizado = await repo.atualizar('eventosAgenda', req.params.id, mudanca);
    await atualizarRemedio(repo, atualizado);
    if (mudanca.status) await registrarNoDia(req, atualizado);
    res.json(atualizado);
  });

  r.delete('/:id', exigirPapel(['cliente', 'cuidador']), async (req, res) => {
    const evento = await doIdoso(req);
    if (req.papel === 'cuidador' && !doCuidador(req, evento)) {
      throw new ErroHttp(403, 'O cuidador só apaga o que ele mesmo marcou');
    }
    await repo.remover('eventosAgenda', req.params.id);
    await pausarRemedio(repo, evento);
    res.status(204).end();
  });

  return r;
}
