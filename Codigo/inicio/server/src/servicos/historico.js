import { montarDia } from './dia.js';
import { agora } from './tempo.js';

/* Linha do tempo (só leitura): o que aconteceu com o idoso num dia, juntando o que a rede já registra
   no app — remédios, compromissos e rotina marcados como feitos (ou recusados), anotações, pedidos de ajuda
   e tarefas da rede concluídas — e um resumo dos 7 dias até a data.

   evento: { id, tipo, hora, titulo, detalhe, situacao, por: { id, nome } | null }
   tipo: 'medicamento' | 'consulta' | 'tarefa' | 'agendamento' | 'anotacao' | 'ajuda' | 'tarefa-rede' */

/* "2026-11-29" + n dias */
function somarDias(data, n) {
  const d = new Date(data + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/* datas gravadas como "AAAA-MM-DDTHH:MM:SS" no horário de Brasília (ou Date, no MongoDB) */
function local(valor) {
  if (!valor) return '';
  if (typeof valor === 'string' && !/(Z|[+-]\d\d:\d\d)$/.test(valor)) return valor.replace(' ', 'T');
  return new Date(valor).toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).replace(' ', 'T');
}

function contar(dia) {
  const feitos = dia.itens.filter((i) => i.status === 'feito').length;
  const recusados = dia.itens.filter((i) => i.status === 'recusou').length;
  return { previstos: dia.itens.length, feitos, recusados };
}

export async function montarHistorico(repo, idosoId, data) {
  const hoje = agora().slice(0, 10);
  const datasDaSemana = Array.from({ length: 7 }, (_, n) => somarDias(data, n - 6));
  const [dias, chamados, tarefasRede] = await Promise.all([
    Promise.all(datasDaSemana.map((d) => (d > hoje ? null : montarDia(repo, idosoId, d)))),
    repo.listar('chamadosAjuda', { idosoId }),
    repo.listar('tarefasRede', { idosoId }),
  ]);
  const dia = dias[6];

  /* nome de quem registrou, buscado uma vez por pessoa */
  const nomes = new Map();
  async function pessoa(usuarioId) {
    if (!usuarioId) return null;
    if (!nomes.has(usuarioId)) {
      const usuario = await repo.buscar('usuarios', usuarioId);
      nomes.set(usuarioId, usuario ? { id: usuario.id, nome: usuario.nome } : null);
    }
    return nomes.get(usuarioId);
  }

  const eventos = [];

  for (const item of dia.itens.filter((i) => i.status)) {
    eventos.push({
      id: item.chave,
      tipo: item.tipo,
      hora: item.horarioRegistro || item.horario,
      previsto: item.horarioPrevisto,
      titulo: item.titulo,
      detalhe: item.detalhe || '',
      situacao: item.status,
      por: await pessoa(item.registradoPor),
    });
  }

  for (const nota of dia.anotacoes) {
    eventos.push({
      id: nota.id, tipo: 'anotacao', hora: nota.hora, titulo: nota.texto, detalhe: '', situacao: 'anotado',
      por: await pessoa(nota.autorId),
    });
  }

  for (const c of chamados.filter((x) => local(x.dataHora).startsWith(data))) {
    eventos.push({
      id: c.id, tipo: 'ajuda', hora: local(c.dataHora).slice(11, 16), titulo: 'Pedido de ajuda',
      detalhe: c.mensagem || '', situacao: c.status === 'atendido' ? 'atendido' : 'aberto',
      por: await pessoa(c.abertoPor),
    });
  }

  for (const t of tarefasRede.filter((x) => x.status === 'concluido' && local(x.concluidoEm).startsWith(data))) {
    eventos.push({
      id: t.id, tipo: 'tarefa-rede', hora: local(t.concluidoEm).slice(11, 16), titulo: t.titulo,
      detalhe: t.categoria || 'Tarefa da rede', situacao: 'feito',
      por: await pessoa(t.responsavelId),
    });
  }

  eventos.sort((a, b) => a.hora.localeCompare(b.hora));

  /* o que estava previsto e ainda não foi marcado (só conta o que já passou da hora) */
  const agoraHora = data === hoje ? agora().slice(11, 16) : '24:00';
  const semRegistro = data > hoje ? 0 : dia.itens.filter((i) => !i.status && i.horario <= agoraHora).length;

  return {
    idosoId,
    data,
    eventos,
    resumo: {
      ...contar(dia),
      semRegistro,
      anotacoes: dia.anotacoes.length,
      ajuda: eventos.filter((e) => e.tipo === 'ajuda').length,
    },
    semana: datasDaSemana.map((d, n) => ({ data: d, ...(dias[n] ? contar(dias[n]) : { previstos: 0, feitos: 0, recusados: 0 }) })),
  };
}
