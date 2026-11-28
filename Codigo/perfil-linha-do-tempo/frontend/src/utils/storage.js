import { guardarIdosoEscolhido, lerIdosoEscolhido } from "@ds/sessao.js";

/* a pessoa escolhida é a mesma em todas as telas (design-system/sessao.js) */
export function carregarSelecionado(idosos) {
  const selecionado = lerIdosoEscolhido();
  const existe = idosos.some(function (idoso) {
    return idoso.id === selecionado;
  });

  if (selecionado && existe) {
    return selecionado;
  } else if (idosos.length > 0) {
    return idosos[0].id;
  } else {
    return null;
  }
}

export function salvarSelecionado(id) {
  guardarIdosoEscolhido(id);
}
