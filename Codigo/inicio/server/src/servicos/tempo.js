import { DIAS_SEMANA } from '../validacao.js';

/* "AAAA-MM-DDTHH:MM:SS" no horário de Brasília, mesmo formato das datas do db.json
   (o Render roda em UTC: sem o fuso, os registros saíam 3 horas adiantados) */
export function agora() {
  return new Date().toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).replace(' ', 'T');
}

export function horaAgora() {
  return agora().slice(11, 16);
}

/* "2026-10-27" → "ter" */
export function diaDaSemana(data) {
  return DIAS_SEMANA[new Date(data + 'T12:00:00Z').getUTCDay()];
}
