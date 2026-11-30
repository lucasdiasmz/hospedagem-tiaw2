import { DIAS_SEMANA } from '../validacao.js';
import { diaDaSemana } from './tempo.js';

/* coleção de origem do evento → "tipo" usado nos registros do dia (a homepage grava esses registros) */
const TIPO_REGISTRO = {
  medicamentos: 'medicamento',
  tarefas: 'tarefa',
  consultas: 'consulta',
  agendamentos: 'agendamento',
};

/* compromisso marcado direto na agenda → "tipo" do registro que o Início grava (inicio/server: dia.js) */
const TIPO_DA_AGENDA = { consulta: 'consulta', exame: 'consulta', visita: 'agendamento', medicamento: 'medicamento', tarefa: 'tarefa' };

/* tipos de rotina: aparecem no calendário, mas não em "Próximos dias" */
const ROTINA = ['medicamento', 'tarefa'];

/* "2026-10-30" + 3 → "2026-11-02" */
export function somarDias(data, n) {
  const d = new Date(data + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/* "2026-10" → ["2026-10-01", ..., "2026-10-31"] */
export function diasDoMes(mes) {
  const dias = [];
  for (let d = mes + '-01'; d.startsWith(mes); d = somarDias(d, 1)) dias.push(d);
  return dias;
}

/* o evento acontece nessa data? (eventos recorrentes valem a partir da data de início) */
export function aconteceEm(evento, data) {
  if (data < evento.data) return false;
  if (!evento.recorrencia) return data === evento.data;
  return evento.recorrencia.diasSemana.includes(diaDaSemana(data));
}

/* o registro do dia que corresponde ao compromisso, ou null (anotações e exames do cadastro não têm) */
export function registroDe(evento, data, horario = evento.horario) {
  const tipo = evento.origem ? TIPO_REGISTRO[evento.origem.colecao] : TIPO_DA_AGENDA[evento.tipo];
  return tipo ? { data, tipo, itemId: evento.origem?.id || evento.id, horarioPrevisto: horario } : null;
}

const chaveRegistro = (tipo, itemId, data, horario) => `${tipo}:${itemId}@${data}@${horario}`;

/* Uma ocorrência do evento num dia.
   Status: cancelado vale para todos os dias; nas repetições o status volta a "confirmado";
   e se o item foi registrado como feito na tela inicial, a ocorrência fica "concluido". */
function ocorrencia(evento, data, registros, horario = evento.horario, extra = false) {
  let status = evento.status;
  if (status !== 'cancelado') {
    if (evento.recorrencia && data !== evento.data) status = 'confirmado';
    const r = registroDe(evento, data, horario);
    const registro = r && registros.get(chaveRegistro(r.tipo, r.itemId, data, horario));
    if (registro?.status === 'feito') status = 'concluido';
  }
  return {
    chave: evento.id + '@' + data + (extra ? '@' + horario : ''),
    /* remédio que só existe no cadastro não tem compromisso para editar aqui */
    eventoId: evento.doCadastro ? null : evento.id,
    tipo: evento.tipo,
    data,
    horario,
    titulo: evento.titulo,
    subtitulo: evento.subtitulo || '',
    status,
    recorrencia: evento.recorrencia || null,
    lembrete: evento.lembrete || null,
    origem: evento.origem || null,
    criadoPor: evento.criadoPor || null,
  };
}

/* remédio do cadastro: vale nesta data? (mesma regra de Medicamentos e do Início) */
function remedioValeEm(m, data) {
  return m.ativo && (!m.dataInicio || data >= m.dataInicio) && (!m.dataFim || data <= m.dataFim)
    && (!m.diasSemana?.length || m.diasSemana.includes(diaDaSemana(data)));
}

/* remédios do cadastro que não foram marcados pela agenda também aparecem nela */
function eventosDoCadastro(medicamentos, eventos) {
  const naAgenda = new Set(eventos.filter((e) => e.origem?.colecao === 'medicamentos').map((e) => e.origem.id));
  return medicamentos.filter((m) => m.ativo && !naAgenda.has(m.id)).map((m) => ({
    id: 'remedio-' + m.id,
    doCadastro: true,
    tipo: 'medicamento',
    data: (m.dataInicio || m.criadoEm || '').slice(0, 10),
    horario: m.horarios[0],
    titulo: m.nome + ' ' + m.dosagem,
    subtitulo: m.categoria || '',
    status: 'confirmado',
    recorrencia: m.dataFim && m.dataFim === m.dataInicio ? null
      : { frequencia: m.diasSemana?.length && m.diasSemana.length < 7 ? 'semanal' : 'diaria', diasSemana: m.diasSemana?.length ? m.diasSemana : [...DIAS_SEMANA] },
    origem: { colecao: 'medicamentos', id: m.id },
  }));
}

/* as ocorrências de um evento no dia. O de remédio segue o cadastro: horários e dias de lá,
   e some quando o remédio é pausado (antes a agenda ficava com o horário antigo) */
function ocorrenciasNoDia(evento, data, registros, remedios) {
  const remedio = evento.origem?.colecao === 'medicamentos' && remedios.get(evento.origem.id);
  if (!remedio) return aconteceEm(evento, data) ? [ocorrencia(evento, data, registros)] : [];
  if (data < evento.data || !remedioValeEm(remedio, data)) return [];
  return remedio.horarios.map((h, n) => ocorrencia(evento, data, registros, h, n > 0));
}

/* ocorrências dos eventos do idoso entre duas datas (inclusive), em ordem de data e horário */
export async function ocorrenciasEntre(repo, idosoId, de, ate) {
  const [eventos, registros, medicamentos] = await Promise.all([
    repo.listar('eventosAgenda', { idosoId }),
    repo.listar('registros', { idosoId }),
    repo.listar('medicamentos', { idosoId }),
  ]);
  const remedios = new Map(medicamentos.map((m) => [m.id, m]));
  const porChave = new Map(
    registros
      .filter((r) => r.data >= de && r.data <= ate)
      .map((r) => [chaveRegistro(r.tipo, r.itemId, r.data, r.horarioPrevisto), r]),
  );

  const todos = [...eventos, ...eventosDoCadastro(medicamentos, eventos)];
  const lista = [];
  for (let data = de; data <= ate; data = somarDias(data, 1)) {
    todos.forEach((e) => lista.push(...ocorrenciasNoDia(e, data, porChave, remedios)));
  }
  return lista.sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario));
}

/* agenda do mês: ocorrências e resumo por tipo (cancelados não contam) */
export async function montarMes(repo, idosoId, mes) {
  const dias = diasDoMes(mes);
  const [eventos, medicamentos] = await Promise.all([
    ocorrenciasEntre(repo, idosoId, dias[0], dias.at(-1)),
    repo.listar('medicamentos', { idosoId, ativo: true }),
  ]);
  const validos = eventos.filter((e) => e.status !== 'cancelado');
  const contar = (tipo) => validos.filter((e) => e.tipo === tipo).length;
  return {
    idosoId,
    mes,
    eventos,
    resumo: {
      consulta: contar('consulta'),
      exame: contar('exame'),
      visita: contar('visita'),
      /* remédios em uso, do cadastro de medicamentos */
      medicamento: medicamentos.length,
    },
  };
}

/* próximos compromissos depois de "data" (sem remédios e tarefas de rotina), olhando até 90 dias */
export async function proximos(repo, idosoId, data, limite) {
  const eventos = await ocorrenciasEntre(repo, idosoId, somarDias(data, 1), somarDias(data, 90));
  return eventos.filter((e) => !ROTINA.includes(e.tipo) && e.status !== 'cancelado').slice(0, limite);
}
