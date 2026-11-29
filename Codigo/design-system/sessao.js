/* Sessão no navegador. O login fica num cookie HttpOnly, que o JavaScript não lê: aqui só ficam o nome e
   o perfil (preferencias.js), para desenhar o menu. Quem decide o que cada um pode ver são as APIs.
   O cookie vale para um endereço só, então o login precisa do site único (ou do localhost). */
import { TELAS, urlApi } from './navegacao.js';
import { lerPreferencias, salvarPreferencias } from './preferencias.js';

const URL_AUTH = urlApi('inicio') + '/api/auth';

/* guarda quem entrou; as preferências de acessibilidade continuam as mesmas */
export function guardarUsuario(usuario) {
  salvarPreferencias({
    perfil: usuario.papel, nome: usuario.nome, usuarioId: usuario.id, vinculado: usuario.vinculado,
    /* conta de idoso: { id, fotoEm } da foto dele, para o menu (Retrato.jsx) */
    fotoIdoso: usuario.fotoIdoso || undefined,
    /* familiar e cuidador: { usuarioId, fotoEm } da foto da conta */
    fotoUsuario: usuario.fotoEm ? { usuarioId: usuario.id, fotoEm: usuario.fotoEm } : undefined,
    telefone: undefined, mobilidade: undefined, cuidador: undefined,
  });
}

/* depois de trocar a foto da conta (familiar e cuidador), o menu mostra a nova */
export function salvarFotoDoUsuario(fotoEm) {
  const usuarioId = lerPreferencias().usuarioId;
  salvarPreferencias({ fotoUsuario: fotoEm && usuarioId ? { usuarioId, fotoEm } : undefined });
}

/* depois de trocar a foto: se é a do idoso da própria conta, o menu mostra a nova */
export function salvarFotoDaConta(idosoId, fotoEm) {
  const atual = lerPreferencias().fotoIdoso;
  const daConta = atual ? atual.id === idosoId : lerPreferencias().perfil === 'idoso';
  if (daConta) salvarPreferencias({ fotoIdoso: { id: idosoId, fotoEm } });
}

/* quem ainda não tem idoso liberado vai primeiro para a tela Vincular (o idoso espera alguém usar o código dele;
   familiar e cuidador digitam o código do idoso); o cuidador ligado escolhe quem vai cuidar */
export function destinoDepoisDeEntrar(usuario, destino = TELAS.inicio) {
  if (usuario?.vinculado === false) return TELAS.vincular;
  if (usuario?.papel === 'cuidador') return TELAS.escolher;
  return destino;
}

/* Pessoa cuidada escolhida: a mesma em todas as telas (Início, Agenda, Medicamentos, Perfil).
   Fica no cookie das preferências, que vale entre as portas do localhost e no site único;
   o localStorage antigo continua como reserva. */
export const CHAVE_IDOSO = 'acessamob_idoso_selecionado';

export function lerIdosoEscolhido() {
  const daPreferencia = lerPreferencias().idosoId;
  if (daPreferencia) return daPreferencia;
  try {
    return localStorage.getItem(CHAVE_IDOSO);
  } catch {
    return null;
  }
}

export function guardarIdosoEscolhido(id) {
  salvarPreferencias({ idosoId: String(id) });
  try {
    localStorage.setItem(CHAVE_IDOSO, String(id));
  } catch {
    /* modo privado: o cookie já resolve */
  }
}

/* pessoas que quem está logado acompanha (API do início) */
export async function buscarIdosos() {
  const resposta = await pedir(urlApi('inicio') + '/api/idosos');
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'O servidor não respondeu como esperado.');
  return dados;
}

/* situação do vínculo (GET /api/vinculo); guarda vinculado para o Shell */
export async function buscarVinculo() {
  const resposta = await pedir(urlApi('inicio') + '/api/vinculo');
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'O servidor não respondeu como esperado.');
  salvarPreferencias({ vinculado: dados.vinculado });
  return dados;
}

/* o familiar ou o cuidador usa o código do idoso */
export async function usarCodigoDoIdoso(codigo) {
  let resposta;
  try {
    resposta = await pedir(urlApi('inicio') + '/api/vinculo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ codigo }),
    });
  } catch {
    throw new Error('Sem conexão com o servidor. Confira a internet e tente de novo.');
  }
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'O servidor não respondeu como esperado.');
  salvarPreferencias({ vinculado: dados.vinculado });
  return dados;
}

function esquecerUsuario() {
  guardarUsuario({ papel: null, nome: '', id: undefined, vinculado: undefined, fotoIdoso: undefined, fotoEm: undefined });
  salvarPreferencias({ idosoId: undefined });
}

/* a primeira ida vale: o Shell também manda para a entrada quando o perfil some */
let saindo = false;
export function irParaEntrada(motivo = '') {
  if (saindo) return;
  saindo = true;
  window.location.replace(TELAS.boasVindas + motivo);
}

/* fetch das telas: sem sessão (401), volta para as boas-vindas. A promessa fica pendente de propósito,
   para a tela não piscar um erro enquanto a página troca. */
export async function pedir(url, opcoes) {
  const resposta = await fetch(url, opcoes);
  if (resposta.status !== 401) return resposta;
  irParaEntrada('?sessao=fim');
  esquecerUsuario();
  return new Promise(() => {});
}

async function chamar(caminho, corpo) {
  let resposta;
  try {
    resposta = await fetch(URL_AUTH + caminho, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
  } catch {
    throw new Error('Sem conexão com o servidor. Confira a internet e tente de novo.');
  }
  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.erro || 'O servidor não respondeu como esperado.');
  return dados;
}

export async function entrar(email, senha) {
  const usuario = await chamar('/entrar', { email, senha });
  guardarUsuario(usuario);
  return usuario;
}

export async function cadastrar(dados) {
  const usuario = await chamar('/cadastrar', dados);
  guardarUsuario(usuario);
  return usuario;
}

export async function sair() {
  await chamar('/sair', {});
  irParaEntrada();
  esquecerUsuario();
}
