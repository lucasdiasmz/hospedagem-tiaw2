/* Mensagens entre a família (idoso ou familiar) e o cuidador. A API fica na de cuidadores (/api/conversas).
   - useConversas(): a lista, buscada de 30 em 30 s e ao voltar para a aba; o Shell e as telas dividem a mesma busca;
   - <Conversa>: as mensagens e o campo de escrever (janela de conversa);
   - <AvisoMensagens>: o aviso que aparece para a família quando o cuidador responde (ou recusa). */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Dialogo from './Dialogo.jsx';
import Retrato from './Retrato.jsx';
import { IconeCheck, IconeConversa, IconeFechar } from './Icones.jsx';
import { urlApiDe } from './navegacao.js';
import { buscarVinculo, pedir } from './sessao.js';
import { usePermissoes } from './permissoes.js';

/* a API de cuidadores, chamada de qualquer tela (o aviso aparece em todas) */
const URL_CONVERSAS = urlApiDe('cuidadores') + '/api/conversas';
const INTERVALO = 30000;

async function chamar(caminho = '', { metodo = 'GET', corpo } = {}) {
  let resposta;
  try {
    resposta = await pedir(URL_CONVERSAS + caminho, {
      method: metodo,
      headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new Error('Sem conexão com o servidor. Confira a internet e tente de novo.');
  }
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(dados.mensagem || 'Não foi possível enviar. Tente de novo.');
  return dados;
}

/* ---- lista compartilhada (uma busca só por página) ---- */
let estado = { conversas: null, erro: '' };
const ouvintes = new Set();
let relogio = null;

function publicar(novo) {
  estado = { ...estado, ...novo };
  ouvintes.forEach((avisar) => avisar());
}

export async function recarregarConversas() {
  try {
    publicar({ conversas: await chamar(), erro: '' });
  } catch (falha) {
    publicar({ erro: falha.message });
  }
}

/* depois de uma ação, a conversa que voltou da API entra na lista na hora */
export function trocarConversa(conversa) {
  const lista = estado.conversas || [];
  const outras = lista.filter((c) => c.id !== conversa.id);
  publicar({ conversas: [conversa, ...outras].sort((a, b) => String(b.atualizadaEm).localeCompare(String(a.atualizadaEm))) });
}

function aoVoltar() {
  if (document.visibilityState === 'visible') recarregarConversas();
}

function assinar(avisar) {
  ouvintes.add(avisar);
  if (ouvintes.size === 1) {
    recarregarConversas();
    relogio = setInterval(() => { if (document.visibilityState === 'visible') recarregarConversas(); }, INTERVALO);
    document.addEventListener('visibilitychange', aoVoltar);
  }
  return () => {
    ouvintes.delete(avisar);
    if (!ouvintes.size) {
      clearInterval(relogio);
      document.removeEventListener('visibilitychange', aoVoltar);
    }
  };
}

export function useConversas() {
  return useSyncExternalStore(assinar, () => estado);
}

export const iniciarConversa = (cuidadorId, texto) => chamar('', { metodo: 'POST', corpo: { cuidadorId, texto } }).then((c) => { trocarConversa(c); return c; });
export const responderConversa = (id, aceitar, texto) => chamar('/' + id + '/resposta', { metodo: 'POST', corpo: { aceitar, texto } }).then((c) => { trocarConversa(c); return c; });
const enviarMensagem = (id, texto) => chamar('/' + id + '/mensagens', { metodo: 'POST', corpo: { texto } }).then((c) => { trocarConversa(c); return c; });
const marcarLida = (id) => chamar('/' + id + '/lida', { metodo: 'POST' }).then(trocarConversa).catch(() => {});

/* ---- textos ---- */
export const primeiroNome = (nome = '') => nome.trim().split(/\s+/)[0] || '';
const PAPEL_FAMILIA = { idoso: 'Idoso(a)', cliente: 'Familiar' };
export const papelDaFamilia = (papel) => PAPEL_FAMILIA[papel] || 'Família';
/* foto de quem escreveu pela família (o idoso ou o familiar), servida pela API de conversas */
export const fotoDaFamilia = (c) => (c.familia?.fotoEm ? { url: URL_CONVERSAS + '/' + c.id + '/foto', fotoEm: c.familia.fotoEm } : null);

/* o nome de quem está do outro lado */
export const nomeDoOutro = (c) => (c.lado === 'familia' ? c.cuidador.nome : c.familia.nome);

export function quando(iso) {
  if (!iso) return '';
  const data = new Date(iso);
  const hoje = new Date();
  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (data.toDateString() === hoje.toDateString()) return 'hoje, ' + hora;
  const ontem = new Date(hoje);
  ontem.setDate(hoje.getDate() - 1);
  if (data.toDateString() === ontem.toDateString()) return 'ontem, ' + hora;
  return data.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ', ' + hora;
}

/* o lado que pode escrever agora: a família enquanto não foi recusada; o cuidador depois de aceitar */
export function podeEscrever(c) {
  return c.lado === 'familia' ? c.status !== 'recusada' : c.status === 'aceita';
}

/* ---- campo de escrever ---- */
export function CampoMensagem({ rotulo = 'Sua mensagem', botao = 'Enviar', aoEnviar, placeholder, autoFocus = false }) {
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const campo = useRef(null);

  /* o <dialog> põe o foco no primeiro botão ao abrir; o campo pega o foco logo depois */
  useEffect(() => {
    if (!autoFocus) return undefined;
    const quadro = requestAnimationFrame(() => campo.current?.focus());
    return () => cancelAnimationFrame(quadro);
  }, [autoFocus]);

  async function enviar(e) {
    e.preventDefault();
    if (!texto.trim()) {
      setErro('Escreva a mensagem antes de enviar.');
      return;
    }
    setEnviando(true);
    setErro('');
    try {
      await aoEnviar(texto.trim());
      setTexto('');
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="conversa-escrever" onSubmit={enviar}>
      <label className="campo">
        {rotulo}
        <textarea ref={campo} rows="3" maxLength="500" value={texto} placeholder={placeholder}
          aria-invalid={erro ? 'true' : undefined}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) enviar(e); }} />
      </label>
      {erro && <p className="erro-form" role="alert">{erro}</p>}
      <div className="conversa-escrever-rodape">
        <small>{texto.length > 400 ? 500 - texto.length + ' letras restantes' : ''}</small>
        <button type="submit" className="btn btn-primario" disabled={enviando}>
          <IconeConversa />{enviando ? 'Enviando…' : botao}
        </button>
      </div>
    </form>
  );
}

/* ---- as mensagens de uma conversa ---- */
export function Mensagens({ conversa }) {
  const fim = useRef(null);
  const outro = primeiroNome(nomeDoOutro(conversa));
  useEffect(() => {
    fim.current?.scrollIntoView({ block: 'end' });
  }, [conversa.mensagens.length]);

  return (
    <ol className="conversa-mensagens" aria-label="Mensagens">
      {conversa.mensagens.map((m) => {
        const minha = m.de === conversa.lado;
        return (
          <li key={m.id} className={'balao' + (minha ? ' balao--minha' : '')}>
            <span className="somente-leitor">{minha ? 'Você' : outro} escreveu:</span>
            <p>{m.texto}</p>
            <time dateTime={m.em}>{minha ? 'Você' : outro}, {quando(m.em)}</time>
          </li>
        );
      })}
      <li ref={fim} className="conversa-fim" aria-hidden="true" />
    </ol>
  );
}

/* janela de conversa: lê (e marca como lida) e escreve */
export function Conversa({ conversa }) {
  const outro = primeiroNome(nomeDoOutro(conversa));
  const familia = conversa.lado === 'familia';

  useEffect(() => {
    if (conversa.naoLidas > 0 || conversa.recusaNova) marcarLida(conversa.id);
  }, [conversa.id, conversa.naoLidas, conversa.recusaNova]);

  return (
    <div className="conversa">
      <Mensagens conversa={conversa} />
      {conversa.status === 'pendente' && familia && (
        <p className="conversa-nota">{outro} ainda não aceitou a conversa. Você recebe um aviso quando responder.</p>
      )}
      {conversa.status === 'recusada' && (
        <p className="conversa-nota conversa-nota--recusa">
          {familia ? outro + ' não pode conversar agora. Você pode procurar outros cuidadores.' : 'Você recusou esta conversa.'}
        </p>
      )}
      {podeEscrever(conversa) && (
        <CampoMensagem rotulo={'Escrever para ' + outro} aoEnviar={(texto) => enviarMensagem(conversa.id, texto)} />
      )}
    </div>
  );
}

/* ---- código do idoso, sempre à vista na conversa (só para o próprio idoso, que decide quando passar) ---- */
let codigoGuardado = null;

function CodigoDoIdoso() {
  const [codigo, setCodigo] = useState(codigoGuardado);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (codigoGuardado) return;
    buscarVinculo().then((d) => { codigoGuardado = d.codigo || null; setCodigo(codigoGuardado); }).catch(() => {});
  }, []);

  if (!codigo) return null;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* sem acesso à área de transferência: o código continua à vista para ditar */
    }
  }

  return (
    <button type="button" className="codigo-conversa" onClick={copiar}
      aria-label={copiado ? 'Código copiado' : 'Seu código ' + codigo + '. Tocar para copiar'}>
      <small>{copiado ? 'Copiado' : 'Seu código'}</small>
      <strong>{copiado ? <IconeCheck /> : null}{codigo}</strong>
    </button>
  );
}

/* a janela de qualquer conversa; para o idoso, o código dele fica no topo, ao lado do X */
export function DialogoConversa({ aberto, aoFechar, titulo, descricao, children }) {
  const { perfil } = usePermissoes();
  return (
    <Dialogo aberto={aberto} aoFechar={aoFechar} className="dialogo--conversa" titulo={titulo} descricao={descricao}
      extra={perfil === 'idoso' ? <CodigoDoIdoso /> : null}>
      {children}
    </Dialogo>
  );
}

/* ---- aviso de mensagem nova (para o idoso e o familiar) ---- */
const CHAVE_DEPOIS = 'acessamob_mensagens_depois';

function lerDepois() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE_DEPOIS) || '[]');
  } catch {
    return [];
  }
}

/* o que há de novo numa conversa; muda quando chega outra mensagem, e o aviso volta */
function marcaDaNovidade(c) {
  const ultima = [...c.mensagens].reverse().find((m) => m.de === 'cuidador');
  return c.id + ':' + (c.recusaNova ? 'recusa' : ultima?.id);
}

export function AvisoMensagens() {
  const { conversas } = useConversas();
  const [depois, setDepois] = useState(lerDepois);
  const [abertaId, setAbertaId] = useState(null);

  const nova = (conversas || []).find((c) => c.lado === 'familia' && (c.naoLidas > 0 || c.recusaNova) && !depois.includes(marcaDaNovidade(c)));
  const aberta = abertaId && (conversas || []).find((c) => c.id === abertaId);

  function deixarParaDepois(c) {
    const lista = [...depois, marcaDaNovidade(c)].slice(-30);
    setDepois(lista);
    try {
      sessionStorage.setItem(CHAVE_DEPOIS, JSON.stringify(lista));
    } catch {
      /* sem sessionStorage o aviso só some até recarregar */
    }
  }

  const ultima = nova && [...nova.mensagens].reverse().find((m) => m.de === 'cuidador');
  const nome = nova && primeiroNome(nova.cuidador.nome);

  return (
    <>
      {nova && !aberta && (
        <section className="aviso-mensagem" role="dialog" aria-modal="false" aria-labelledby="aviso-mensagem-titulo" key={marcaDaNovidade(nova)}>
          <Retrato className="aviso-mensagem-foto" nome={nova.cuidador.nome} foto={nova.cuidador.fotoConta} />
          <div className="aviso-mensagem-texto">
            <h2 id="aviso-mensagem-titulo">
              {nova.recusaNova ? nome + ' não pode conversar agora' : 'Mensagem de ' + nova.cuidador.nome}
            </h2>
            {ultima && !nova.recusaNova && <p>“{ultima.texto}”</p>}
            {nova.recusaNova && <p>{nome} recusou o seu pedido de conversa.</p>}
          </div>
          <button type="button" className="btn-icone aviso-mensagem-fechar" aria-label="Ver depois" onClick={() => deixarParaDepois(nova)}>
            <IconeFechar />
          </button>
          <div className="aviso-mensagem-acoes">
            {nova.recusaNova ? (
              <button type="button" className="btn btn-primario" onClick={() => { marcarLida(nova.id); }}>Entendi</button>
            ) : (
              <>
                <button type="button" className="btn" onClick={() => deixarParaDepois(nova)}>Depois</button>
                <button type="button" className="btn btn-primario" onClick={() => setAbertaId(nova.id)}>
                  <IconeConversa />Ler e responder
                </button>
              </>
            )}
          </div>
        </section>
      )}

      <DialogoConversa aberto={Boolean(aberta)} aoFechar={() => setAbertaId(null)}
        titulo={aberta ? 'Conversa com ' + aberta.cuidador.nome : 'Conversa'}>
        {aberta && <Conversa conversa={aberta} />}
      </DialogoConversa>
    </>
  );
}
