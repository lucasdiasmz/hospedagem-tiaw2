/* Telefone brasileiro com DDD, nos campos de todas as telas.
   formatarTelefone: enquanto digita, "31999991234" → "(31) 99999-1234" (no máximo 11 números).
   telefoneValido: 10 números (fixo) ou 11 (celular). */
export const TAMANHO_TELEFONE = 15; /* "(31) 99999-1234" */

export function formatarTelefone(valor = '') {
  const n = String(valor).replace(/\D/g, '').slice(0, 11);
  if (n.length <= 2) return n.length ? '(' + n : '';
  const ddd = '(' + n.slice(0, 2) + ') ';
  const resto = n.slice(2);
  if (resto.length <= 4) return ddd + resto;
  /* celular (9 números) separa 5 + 4; fixo, 4 + 4 */
  const corte = n.length === 11 ? 5 : 4;
  return ddd + resto.slice(0, corte) + '-' + resto.slice(corte);
}

export function telefoneValido(valor = '') {
  return /^\d{10,11}$/.test(String(valor).replace(/\D/g, ''));
}
