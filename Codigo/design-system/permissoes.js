/* O que cada perfil vê e pode fazer.
   Perfis: 'idoso', 'cliente' (familiar responsável) e 'cuidador' (profissional).
   O perfil vem do login (sessao.js). Quem não entrou é levado para as boas-vindas pelo Shell.

   Atenção: esconder telas e botões no front NÃO é segurança, só organiza a interface.
   Cada API confere a sessão, o vínculo e o papel (Codigo/auth). Mude os dois lados juntos. */
import { usePreferencias } from './preferencias.js';

export const PERFIL_PADRAO = 'idoso';

/* telas que cada perfil acessa (ids usados no Shell) */
const TELAS = {
  /* o idoso vê as tarefas que a rede faz por ele, sem criar nem mudar */
  idoso: ['inicio', 'agenda', 'medicamentos', 'tarefas', 'linha-do-tempo', 'perfis', 'cuidadores', 'vincular', 'mensagens', 'conta'],
  cliente: ['inicio', 'agenda', 'medicamentos', 'cadastro-medicamentos', 'tarefas', 'linha-do-tempo', 'perfis', 'cuidadores', 'vincular', 'mensagens', 'conta'],
  /* o cuidador vê a lista de cuidadores para conferir como o perfil dele aparece (sem pedir nem avaliar) */
  cuidador: ['inicio', 'agenda', 'medicamentos', 'cadastro-medicamentos', 'tarefas', 'linha-do-tempo', 'perfis', 'cuidadores', 'vincular', 'mensagens', 'conta'],
};

/* ações dentro das telas */
const ACOES = {
  idoso: [
    'medicamentos.registrar',
    /* o idoso não convida: ele passa o código dele (tela Vincular) */
    'inicio.concluir', 'inicio.ajuda',
    /* mensagem: escreve ao cuidador pelo perfil dele (mesmo sem vínculo, para conhecer antes) */
    'cuidadores.solicitar', 'cuidadores.avaliar', 'cuidadores.mensagem',
  ],
  cliente: [
    'rede.convidar',
    'agenda.criar', 'agenda.editar', 'agenda.concluir',
    'medicamentos.registrar', 'medicamentos.cadastrar',
    'tarefas.criar', 'tarefas.editar', 'tarefas.mudarStatus', 'tarefas.compras',
    'inicio.concluir', 'inicio.anotar', 'inicio.ajuda', 'inicio.gestao',
    'linha.marcarVisto', 'linha.plantao',
    'perfil.editar',
    'cuidadores.solicitar', 'cuidadores.avaliar', 'cuidadores.mensagem',
  ],
  cuidador: [
    /* agenda.anotar: marca remédios e anotações e edita o que ele mesmo marcou */
    'agenda.concluir', 'agenda.anotar',
    'medicamentos.registrar', 'medicamentos.cadastrar',
    'tarefas.criar', 'tarefas.editar', 'tarefas.mudarStatus', 'tarefas.compras',
    /* o cuidador não chama ajuda pela tela: ele é quem atende */
    'inicio.concluir', 'inicio.anotar',
    'linha.marcarVisto', 'linha.plantao',
  ],
};

/* idoso e cuidador só usam as telas depois do vínculo por código (tela Vincular) */
export const PERFIS_COM_VINCULO = ['idoso', 'cuidador'];

export const NOMES_PERFIL = { idoso: 'Idoso(a)', cliente: 'Familiar responsável', cuidador: 'Cuidador(a)' };

export function perfilValido(perfil) {
  return TELAS[perfil] ? perfil : PERFIL_PADRAO;
}

export function podeVerTela(perfil, tela) {
  return TELAS[perfilValido(perfil)].includes(tela);
}

export function podeFazer(perfil, acao) {
  return ACOES[perfilValido(perfil)].includes(acao);
}

/* hook para as telas: const { perfil, pode } = usePermissoes(); if (pode('agenda.criar')) ... */
export function usePermissoes() {
  const [prefs] = usePreferencias();
  const perfil = perfilValido(prefs.perfil);
  return {
    perfil,
    pode: (acao) => podeFazer(perfil, acao),
    podeVer: (tela) => podeVerTela(perfil, tela),
  };
}
