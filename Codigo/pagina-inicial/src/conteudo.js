/* Textos da página inicial, separados do layout */
import { TELAS } from '@ds/navegacao.js';
import telaAgenda from './imagens/tela-agenda.webp';
import telaCuidadores from './imagens/tela-cuidadores.webp';
import telaInicio from './imagens/tela-inicio.webp';
import telaLinha from './imagens/tela-linha.webp';
import telaRemedios from './imagens/tela-remedios.webp';
import telaTarefas from './imagens/tela-tarefas.webp';

export const LINKS = {
  entrar: TELAS.boasVindas,
  criar: TELAS.boasVindas + '?criar=1',
  cuidador: TELAS.boasVindas + '?perfil=cuidador',
  inicio: TELAS.inicio,
};

export const MENU = [
  { id: 'topo', rotulo: 'Início' },
  { id: 'telas', rotulo: 'Por dentro' },
  { id: 'pessoas', rotulo: 'Para quem' },
  { id: 'sobre', rotulo: 'Sobre' },
];

/* um dia de exemplo; a página marca o que já passou conforme a hora de quem abre */
export const DIA = [
  { hora: '08:00', cuidado: 'Losartana 50 mg', quem: 'Maria' },
  { hora: '10:00', cuidado: 'Fisioterapia em casa', quem: 'Ana' },
  { hora: '12:30', cuidado: 'Metformina com o almoço', quem: 'Carla' },
  { hora: '16:00', cuidado: 'Buscar fraldas na farmácia', quem: 'Marcos' },
  { hora: '21:00', cuidado: 'Sinvastatina 20 mg', quem: 'Carla' },
];

/* telas reais do sistema, com dados de exemplo */
export const DEMONSTRACAO = [
  { id: 'inicio', titulo: 'Início', texto: 'O próximo cuidado vem primeiro, com o quanto falta e a régua do dia.', tela: telaInicio },
  { id: 'remedios', titulo: 'Remédios', texto: 'Cada dose com nome, hora e orientação. Tomou ou recusou, fica registrado.', tela: telaRemedios },
  { id: 'agenda', titulo: 'Agenda', texto: 'Consultas, visitas e exames da semana ou do mês, ao lado dos remédios.', tela: telaAgenda },
  { id: 'tarefas', titulo: 'Tarefas', texto: 'A família divide as tarefas, acompanha o prazo e mantém a lista de compras.', tela: telaTarefas },
  { id: 'linha', titulo: 'Linha do tempo', texto: 'O que aconteceu no dia, com alertas e a passagem de plantão.', tela: telaLinha },
  { id: 'cuidadores', titulo: 'Cuidadores', texto: 'Busca por serviço e dia, com valor por dia e avaliações de famílias.', tela: telaCuidadores },
];

/* o que cada perfil faz: o mesmo de design-system/permissoes.js */
export const PESSOAS = [
  {
    id: 'idoso', titulo: 'Quem é cuidado',
    texto: 'Vê o próximo cuidado em letra grande, marca o remédio com um toque e pede ajuda para a rede inteira.',
  },
  {
    id: 'familia', titulo: 'A família',
    texto: 'Cadastra remédios, marca consultas, divide as tarefas e acompanha de longe o que já foi feito.',
  },
  {
    id: 'cuidador', titulo: 'O cuidador',
    texto: 'Começa o plantão sabendo o que falta, registra doses e relatos e deixa tudo escrito para quem vem depois.',
  },
];
