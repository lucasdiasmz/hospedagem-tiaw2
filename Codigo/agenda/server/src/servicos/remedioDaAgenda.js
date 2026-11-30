import { agora, diaDaSemana } from './tempo.js';

/* Um "Medicamento" marcado na agenda vira um remédio de verdade (coleção medicamentos): aparece em
   Medicamentos, no Início e nas doses do dia. O evento guarda origem { colecao: 'medicamentos', id },
   como os remédios do cadastro; editar ou apagar o evento atualiza o remédio. */

function camposDoRemedio(evento) {
  const repete = Boolean(evento.recorrencia);
  return {
    nome: evento.titulo.slice(0, 60),
    dosagem: (evento.subtitulo || '1 dose').slice(0, 30),
    horarios: [evento.horario],
    frequencia: 1,
    /* repetido: os dias da repetição, a partir da data; de uma vez: só aquele dia */
    diasSemana: repete ? evento.recorrencia.diasSemana : [diaDaSemana(evento.data)],
    dataInicio: evento.data,
    dataFim: repete ? null : evento.data,
    observacoes: (evento.subtitulo || '').slice(0, 120),
  };
}

export async function criarRemedio(repo, idosoId, evento, usuarioId) {
  const cat = await repo.buscarCatalogos();
  return repo.inserir('medicamentos', {
    idosoId,
    ...camposDoRemedio(evento),
    forma: cat.formasMedicamento?.[0] || 'Comprimido',
    via: cat.viasMedicamento?.[0] || 'Oral',
    categoria: '',
    ativo: true,
    cadastradoPor: usuarioId,
    criadoEm: agora(),
    daAgenda: true,
  });
}

/* evento editado: o remédio acompanha (nome, horário, dias); evento cancelado: o remédio pausa */
export async function atualizarRemedio(repo, evento) {
  if (evento.origem?.colecao !== 'medicamentos') return;
  const remedio = await repo.buscar('medicamentos', evento.origem.id);
  if (!remedio?.daAgenda) return;
  await repo.atualizar('medicamentos', remedio.id, { ...camposDoRemedio(evento), ativo: evento.status !== 'cancelado' });
}

/* evento apagado: o remédio sai de uso (fica no histórico, pausado) */
export async function pausarRemedio(repo, evento) {
  if (evento.origem?.colecao !== 'medicamentos') return;
  const remedio = await repo.buscar('medicamentos', evento.origem.id);
  if (remedio?.daAgenda) await repo.atualizar('medicamentos', remedio.id, { ativo: false });
}
