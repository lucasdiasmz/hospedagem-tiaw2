import { diaDaSemana } from './tempo.js';

/* Monta a linha do tempo de um idoso num dia, juntando as quatro fontes de itens
   (medicamentos, tarefas, consultas e agendamentos) com os registros daquele dia.

   Cada item: { chave, tipo, itemId, horarioPrevisto, horario, titulo, detalhe,
                status, horarioRegistro, registradoPor, horarioAdiado }
   "horario" é o adiado, se houver, ou o previsto. */
/* tipo do compromisso marcado na agenda → tipo na linha do tempo do dia */
const TIPO_DA_AGENDA = { consulta: 'consulta', exame: 'consulta', visita: 'agendamento', medicamento: 'medicamento', tarefa: 'tarefa' };
const ROTULO_DA_AGENDA = { consulta: 'Consulta', exame: 'Exame', visita: 'Visita', medicamento: 'Medicação', tarefa: 'Tarefa' };

/* o compromisso da agenda acontece nesta data? (repetidos valem a partir da data de início) */
function aconteceEm(evento, data, semana) {
  if (data < evento.data) return false;
  if (!evento.recorrencia) return data === evento.data;
  return (evento.recorrencia.diasSemana || []).includes(semana);
}

export async function montarDia(repo, idosoId, data) {
  const semana = diaDaSemana(data);
  const [medicamentos, tarefas, consultas, agendamentos, registros, anotacoes, eventos] = await Promise.all([
    repo.listar('medicamentos', { idosoId, ativo: true }),
    repo.listar('tarefas', { idosoId, ativo: true }),
    repo.listar('consultas', { idosoId, data }),
    repo.listar('agendamentos', { idosoId, data }),
    repo.listar('registros', { idosoId, data }),
    repo.listar('anotacoes', { idosoId, data }),
    repo.listar('eventosAgenda', { idosoId }),
  ]);

  const previstos = [];

  /* dias da semana do remédio e, se veio da agenda para um dia só, início e fim */
  const valeHoje = (m) => (!m.dataInicio || data >= m.dataInicio) && (!m.dataFim || data <= m.dataFim)
    && (!m.diasSemana?.length || m.diasSemana.includes(semana));

  medicamentos.filter(valeHoje).forEach((m) => {
    m.horarios.forEach((h) => previstos.push({
      tipo: 'medicamento', itemId: m.id, horarioPrevisto: h,
      titulo: m.nome + ' ' + m.dosagem, detalhe: m.categoria || 'Medicação',
    }));
  });

  tarefas.filter((t) => t.diasSemana.includes(semana)).forEach((t) => previstos.push({
    tipo: 'tarefa', itemId: t.id, horarioPrevisto: t.horario, titulo: t.titulo, detalhe: 'Tarefa',
  }));

  consultas.filter((c) => c.status !== 'cancelada').forEach((c) => previstos.push({
    tipo: 'consulta', itemId: c.id, horarioPrevisto: c.horario,
    titulo: 'Consulta: ' + c.especialidade, detalhe: [c.profissional, c.local].filter(Boolean).join(' · '),
  }));

  for (const a of agendamentos.filter((a) => a.status !== 'cancelado')) {
    const cuidador = await repo.buscar('cuidadores', a.cuidadorId);
    const usuario = cuidador && await repo.buscar('usuarios', cuidador.usuarioId);
    previstos.push({
      tipo: 'agendamento', itemId: a.id, horarioPrevisto: a.horaInicio,
      titulo: 'Visita de ' + (usuario?.nome || 'cuidador(a)'), detalhe: a.horaInicio + ' às ' + a.horaFim,
    });
  }

  /* marcados direto na agenda (sem cadastro de origem; os outros já vêm das coleções acima):
     anotações entram junto das anotações do dia; o resto, como itens para marcar */
  for (const e of eventos.filter((x) => !x.origem && x.status !== 'cancelado' && aconteceEm(x, data, semana))) {
    if (e.tipo === 'anotacao') {
      anotacoes.push({
        id: e.id, idosoId, autorId: e.criadoPor || null, data, hora: e.horario,
        texto: e.subtitulo ? e.titulo + ': ' + e.subtitulo : e.titulo, daAgenda: true,
      });
    } else if (TIPO_DA_AGENDA[e.tipo]) {
      previstos.push({
        tipo: TIPO_DA_AGENDA[e.tipo], itemId: e.id, horarioPrevisto: e.horario,
        titulo: e.titulo, detalhe: e.subtitulo || ROTULO_DA_AGENDA[e.tipo],
      });
    }
  }

  const chaveDe = (x) => x.tipo + ':' + x.itemId + '@' + x.horarioPrevisto;
  const porChave = new Map(registros.map((r) => [chaveDe(r), r]));

  const itens = previstos.map((p) => {
    const r = porChave.get(chaveDe(p)) || {};
    return {
      chave: chaveDe(p),
      ...p,
      horario: r.horarioAdiado || p.horarioPrevisto,
      status: r.status || null,
      horarioRegistro: r.horarioRegistro || null,
      registradoPor: r.registradoPor || null,
      horarioAdiado: r.horarioAdiado || null,
    };
  });

  itens.sort((a, b) => a.horario.localeCompare(b.horario));
  anotacoes.sort((a, b) => a.hora.localeCompare(b.hora));
  return { idosoId, data, itens, anotacoes };
}
