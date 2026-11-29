export const FREQUENCIAS = [
  { valor: 1, rotulo: '1 vez ao dia' },
  { valor: 2, rotulo: '2 vezes ao dia' },
  { valor: 3, rotulo: '3 vezes ao dia' },
  { valor: 4, rotulo: '4 vezes ao dia' },
];

/* horários sugeridos para cada frequência, que o usuário pode ajustar */
const HORARIOS_PADRAO = {
  1: ['08:00'],
  2: ['08:00', '20:00'],
  3: ['08:00', '14:00', '20:00'],
  4: ['06:00', '12:00', '18:00', '22:00'],
};

export function horariosPadrao(frequencia) {
  return HORARIOS_PADRAO[frequencia].slice();
}

/* devolve um objeto { campo: mensagem } com os erros; vazio quando está tudo certo */
/* dias da semana, na ordem de segunda a domingo (ids como no banco) */
export const DIAS_SEMANA = [
  { id: 'seg', curto: 'Seg', nome: 'Segunda' },
  { id: 'ter', curto: 'Ter', nome: 'Terça' },
  { id: 'qua', curto: 'Qua', nome: 'Quarta' },
  { id: 'qui', curto: 'Qui', nome: 'Quinta' },
  { id: 'sex', curto: 'Sex', nome: 'Sexta' },
  { id: 'sab', curto: 'Sáb', nome: 'Sábado' },
  { id: 'dom', curto: 'Dom', nome: 'Domingo' },
];
export const TODOS_OS_DIAS = DIAS_SEMANA.map((d) => d.id);

/* "Todos os dias", "Seg, Qua e Sex" */
export function descreverDias(dias) {
  if (!dias?.length || dias.length === 7) return 'Todos os dias';
  const nomes = DIAS_SEMANA.filter((d) => dias.includes(d.id)).map((d) => d.curto);
  return nomes.length < 2 ? nomes.join('') : nomes.slice(0, -1).join(', ') + ' e ' + nomes.at(-1);
}

export function validar(med) {
  const erros = {};
  if (!med.diasSemana?.length) erros.diasSemana = 'Escolha pelo menos um dia.';
  if (!med.nome.trim()) erros.nome = 'Informe o nome do medicamento.';
  if (!med.dosagem.trim()) erros.dosagem = 'Informe a dosagem. Ex.: 50 mg.';
  if (med.horarios.some((h) => !h)) erros.horarios = 'Preencha todos os horários.';
  else if (new Set(med.horarios).size !== med.horarios.length) erros.horarios = 'Há horários repetidos.';
  return erros;
}
