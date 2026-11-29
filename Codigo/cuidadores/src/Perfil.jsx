import { useEffect, useState } from 'react';
import Shell from '@ds/Shell.jsx';
import Dialogo from '@ds/Dialogo.jsx';
import Toast from '@ds/Toast.jsx';
import { Estado } from '@ds/Componentes.jsx';
import { IconeAgenda, IconeCheck, IconeConversa, IconeEscudo, IconeEstrela, IconeFechar, IconeLocal, IconeRelogio, IconeTelefone, IconeVoltar } from '@ds/Icones.jsx';
import { avaliar, buscarPerfil, listarIdosos, solicitar } from './api.js';
import Retrato from '@ds/Retrato.jsx';
import { TELAS } from '@ds/navegacao.js';
import { usePermissoes } from '@ds/permissoes.js';
import { usePreferencias } from '@ds/preferencias.js';
import { DIAS, EXPERIENCIAS, SERVICOS, SERVICOS_DESCRICAO, dinheiro, nota } from './textos.js';
import { CampoMensagem, Conversa, iniciarConversa, useConversas } from '@ds/Conversas.jsx';

const SECOES = [
    { id: 'sobre', rotulo: 'Sobre' },
    { id: 'atendimento', rotulo: 'Atendimento' },
    { id: 'avaliacoes', rotulo: 'Avaliações' }
];

const ROTULOS_NOTA = ['', 'Ruim', 'Regular', 'Bom', 'Muito bom', 'Excelente'];

function Estrelas({ valor }) {
    return (
        <span className="estrelas" aria-label={nota(valor) + ' de 5 estrelas'}>
            {[1, 2, 3, 4, 5].map(n => <IconeEstrela key={n} className={n <= Math.round(valor) ? '' : 'vazia'} />)}
        </span>
    );
}

function amanha() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toLocaleDateString('sv-SE');
}

/* Solicitar atendimento (RF004): cria uma solicitação pendente para o cuidador responder */
function FormSolicitar({ perfil, aoEnviar, aoFechar }) {
    const [idosos, setIdosos] = useState([]);
    const [pedido, setPedido] = useState({
        idosoId: '',
        servico: perfil.servicos[0] || 'acompanhante',
        data: amanha(),
        horaInicio: perfil.disponibilidade.inicio || '08:00',
        horaFim: perfil.disponibilidade.fim || '12:00',
        mensagem: ''
    });
    const [erro, setErro] = useState('');
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        listarIdosos().then(lista => {
            setIdosos(lista);
            setPedido(p => ({ ...p, idosoId: p.idosoId || lista[0]?.id || '' }));
        }).catch(() => setErro('Não foi possível carregar a lista de idosos.'));
    }, []);

    const mudar = campo => e => setPedido(p => ({ ...p, [campo]: e.target.value }));
    const diaDaSemana = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'][new Date(pedido.data + 'T12:00').getDay()];
    const foraDosDias = perfil.disponibilidade.dias.length > 0 && !perfil.disponibilidade.dias.includes(diaDaSemana);

    async function enviar(e) {
        e.preventDefault();
        setEnviando(true);
        setErro('');
        try {
            await aoEnviar({ ...pedido, cuidadorId: perfil.id });
        } catch (falha) {
            setErro(falha.message);
            setEnviando(false);
        }
    }

    return (
        <form onSubmit={enviar}>
            <label className="campo">
                Para quem é o atendimento?
                <select value={pedido.idosoId} onChange={mudar('idosoId')} required>
                    {idosos.map(i => <option key={i.id} value={i.id}>{i.nome}</option>)}
                </select>
            </label>

            <fieldset className="campo campo-sem-borda">
                <legend>Serviço</legend>
                <div className="pilulas">
                    {perfil.servicos.map(s => (
                        <label key={s} className="pilula">
                            <input type="radio" name="servico" value={s} checked={pedido.servico === s} onChange={mudar('servico')} />
                            {SERVICOS[s] || s}
                        </label>
                    ))}
                </div>
            </fieldset>

            <label className="campo">
                Data
                <input type="date" min={new Date().toLocaleDateString('sv-SE')} value={pedido.data} onChange={mudar('data')} required />
                {foraDosDias && (
                    <small className="aviso-dia">{perfil.nome.split(' ')[0]} normalmente não atende {['sab', 'dom'].includes(diaDaSemana) ? 'aos' : 'às'} {DIAS[diaDaSemana].toLowerCase()}s. Você ainda pode pedir.</small>
                )}
            </label>

            <div className="campos-linha campos-hora">
                <label className="campo">
                    Das
                    <input type="time" value={pedido.horaInicio} onChange={mudar('horaInicio')} required />
                </label>
                <label className="campo">
                    Até
                    <input type="time" value={pedido.horaFim} onChange={mudar('horaFim')} required />
                </label>
            </div>

            <label className="campo">
                <span>Mensagem <small>(opcional)</small></span>
                <textarea rows="3" maxLength="500" value={pedido.mensagem} onChange={mudar('mensagem')}
                    placeholder="Conte o que precisa: rotina, mobilidade, cuidados especiais…" />
            </label>

            {erro && <p className="erro-form" role="alert">{erro}</p>}

            <div className="dialogo-botoes">
                <button type="button" className="btn" onClick={aoFechar}>Cancelar</button>
                <button type="submit" className="btn btn-primario" disabled={enviando || !pedido.idosoId}>
                    {enviando ? 'Enviando…' : 'Enviar solicitação'}
                </button>
            </div>
        </form>
    );
}

/* Mandar mensagem: a primeira vira um pedido de conversa, que o cuidador aceita ou recusa
   (Solicitações de mensagem). Com uma conversa em aberto, a janela mostra as mensagens. */
function MensagemParaCuidador({ perfil, aoEnviar }) {
    const { conversas, erro } = useConversas();
    const nome = perfil.nome.split(' ')[0];
    const aberta = (conversas || []).find(c => c.cuidador.id === perfil.id && c.status !== 'recusada');

    if (conversas === null && !erro) return <Estado tipo="carregando" titulo="Abrindo a conversa…" />;
    if (aberta) return <Conversa conversa={aberta} />;
    return (
        <>
            <p className="mensagem-explica">
                {nome} recebe o seu pedido de conversa e pode aceitar ou recusar. Quando responder, aparece um aviso para você.
            </p>
            <CampoMensagem rotulo={'Mensagem para ' + nome} botao="Enviar mensagem" autoFocus
                placeholder="Ex.: Olá! Procuro alguém para acompanhar minha mãe de manhã. Podemos conversar?"
                aoEnviar={async texto => { await iniciarConversa(perfil.id, texto); aoEnviar(); }} />
        </>
    );
}

/* Avaliar o atendimento (RF005) */
function FormAvaliar({ aoEnviar, aoFechar }) {
    const [valor, setValor] = useState(0);
    const [comentario, setComentario] = useState('');
    const [erro, setErro] = useState('');
    const [enviando, setEnviando] = useState(false);

    async function enviar(e) {
        e.preventDefault();
        if (!valor) {
            setErro('Escolha de 1 a 5 estrelas.');
            return;
        }
        setEnviando(true);
        try {
            await aoEnviar({ nota: valor, comentario });
        } catch (falha) {
            setErro(falha.message);
            setEnviando(false);
        }
    }

    return (
        <form onSubmit={enviar}>
            <fieldset className="campo campo-sem-borda">
                <legend>Sua nota</legend>
                <div className="escolher-estrelas" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">
                    {[1, 2, 3, 4, 5].map(n => (
                        <button key={n} type="button" role="radio" aria-checked={valor === n} aria-label={n + (n === 1 ? ' estrela' : ' estrelas') + ', ' + ROTULOS_NOTA[n]}
                            className={n <= valor ? 'cheia' : ''} onClick={() => { setValor(n); setErro(''); }}>
                            <IconeEstrela />
                        </button>
                    ))}
                </div>
                <small className="rotulo-nota" aria-live="polite">{ROTULOS_NOTA[valor] || 'Toque nas estrelas'}</small>
            </fieldset>

            <label className="campo">
                <span>Comentário <small>(opcional)</small></span>
                <textarea rows="4" maxLength="400" value={comentario} onChange={e => setComentario(e.target.value)}
                    placeholder="Como foi o atendimento? Isso ajuda outras famílias." />
            </label>

            {erro && <p className="erro-form" role="alert">{erro}</p>}

            <div className="dialogo-botoes">
                <button type="button" className="btn" onClick={aoFechar}>Cancelar</button>
                <button type="submit" className="btn btn-primario" disabled={enviando}>{enviando ? 'Enviando…' : 'Publicar avaliação'}</button>
            </div>
        </form>
    );
}

/* ---------- as três abas do perfil: cada uma é uma ficha só, como um currículo ----------
   Rótulo à esquerda, conteúdo à direita; o que o cuidador não preencheu não aparece. */

const capitalizar = (texto) => (texto ? texto[0].toLocaleUpperCase('pt-BR') + texto.slice(1) : texto);

/* "Seg a sex" quando os dias são seguidos; senão "Seg, qua e sex" */
function resumoDias(dias) {
    const ordem = Object.keys(DIAS);
    const marcados = ordem.filter(d => dias.includes(d));
    if (!marcados.length) return '';
    if (marcados.length === 7) return 'Todos os dias';
    const indices = marcados.map(d => ordem.indexOf(d));
    const seguidos = indices.every((n, i) => i === 0 || n === indices[i - 1] + 1);
    const curto = d => DIAS[d].slice(0, 3).toLowerCase();
    if (seguidos && marcados.length > 2) return capitalizar(curto(marcados[0])) + ' a ' + curto(marcados.at(-1));
    const nomes = marcados.map(curto);
    return capitalizar(nomes.length === 1 ? nomes[0] : nomes.slice(0, -1).join(', ') + ' e ' + nomes.at(-1));
}

function LinhaFicha({ rotulo, children }) {
    return (
        <div className="ficha-linha">
            <dt>{rotulo}</dt>
            <dd>{children}</dd>
        </div>
    );
}

function FichaSobre({ perfil }) {
    const primeiro = perfil.nome.split(' ')[0];
    const linhas = perfil.especialidades.length || perfil.qualificacoes.length || perfil.diferenciais.length || perfil.referencias.length;
    return (
        <article className="ficha-cuidador">
            <section className="ficha-abertura" aria-labelledby="ficha-apresentacao">
                <h2 id="ficha-apresentacao">Apresentação</h2>
                <p className="ficha-texto">{perfil.sobre || primeiro + ' ainda não escreveu uma apresentação.'}</p>
            </section>
            {linhas > 0 && (
                <dl className="ficha-linhas">
                    {perfil.especialidades.length > 0 && (
                        <LinhaFicha rotulo="Especialidades">
                            <ul className="ficha-tags">
                                {perfil.especialidades.map(e => <li key={e}>{capitalizar(e)}</li>)}
                            </ul>
                        </LinhaFicha>
                    )}
                    {perfil.qualificacoes.length > 0 && (
                        <LinhaFicha rotulo="Formação">
                            <ul className="ficha-itens">{perfil.qualificacoes.map((q, i) => <li key={i}>{q}</li>)}</ul>
                        </LinhaFicha>
                    )}
                    {perfil.diferenciais.length > 0 && (
                        <LinhaFicha rotulo="Diferenciais">
                            <ul className="ficha-itens">{perfil.diferenciais.map(d => <li key={d}>{capitalizar(d)}</li>)}</ul>
                        </LinhaFicha>
                    )}
                    {perfil.referencias.length > 0 && (
                        <LinhaFicha rotulo="Referências">
                            <ul className="ficha-referencias">
                                {perfil.referencias.map((r, i) => (
                                    <li key={i}>
                                        <strong>{r.nome}</strong>
                                        {r.telefone && <a href={'tel:' + r.telefone.replace(/\D/g, '')}><IconeTelefone />{r.telefone}</a>}
                                    </li>
                                ))}
                            </ul>
                        </LinhaFicha>
                    )}
                </dl>
            )}
        </article>
    );
}

function FichaAtendimento({ perfil }) {
    const { dias, inicio, fim, descricao } = perfil.disponibilidade;
    const local = [perfil.localizacao.bairro, perfil.localizacao.cidade].filter(Boolean).join(', ');
    return (
        <article className="ficha-cuidador">
            <section className="ficha-abertura ficha-agenda" aria-labelledby="ficha-quando">
                <h2 id="ficha-quando">Quando atende</h2>
                <ul className="dias-semana">
                    {Object.entries(DIAS).map(([d, rotulo]) => {
                        const atende = dias.includes(d);
                        return (
                            <li key={d} className={atende ? 'atende' : ''}>
                                <abbr title={rotulo}>{rotulo.slice(0, 3)}</abbr>
                                <span className="somente-leitor">{atende ? 'atende' : 'não atende'}</span>
                            </li>
                        );
                    })}
                </ul>
                {(inicio && fim) || dias.length ? (
                    <p className="ficha-horario">
                        {dias.length > 0 && <span>{resumoDias(dias)}</span>}
                        {inicio && fim && (
                            <span className="ficha-horas">
                                <strong>{inicio}</strong> às <strong>{fim}</strong>{fim < inicio && ' do dia seguinte'}
                            </span>
                        )}
                    </p>
                ) : null}
                {descricao && <p className="ficha-nota">{descricao}</p>}
            </section>

            <dl className="ficha-linhas">
                {perfil.servicos.length > 0 && (
                    <LinhaFicha rotulo="Serviços">
                        <ul className="ficha-servicos">
                            {perfil.servicos.map(s => (
                                <li key={s}>
                                    <strong>{SERVICOS[s] || s}</strong>
                                    {SERVICOS_DESCRICAO[s] && <span>{SERVICOS_DESCRICAO[s]}</span>}
                                </li>
                            ))}
                        </ul>
                    </LinhaFicha>
                )}
                <LinhaFicha rotulo="Diária">
                    {perfil.valorDia !== null
                        ? <p className="ficha-valor"><strong>{dinheiro(perfil.valorDia)}</strong> por dia</p>
                        : <p className="ficha-valor">A combinar</p>}
                </LinhaFicha>
                {local && <LinhaFicha rotulo="Região"><p>{local}</p></LinhaFicha>}
            </dl>

            {(perfil.fazNoAtendimento.length > 0 || perfil.naoFaz.length > 0) && (
                <section className="ficha-secao" aria-labelledby="ficha-combinado">
                    <h2 id="ficha-combinado">O que entra no atendimento</h2>
                    <div className="atendimento">
                        {perfil.fazNoAtendimento.length > 0 && (
                            <div>
                                <h3>Faz</h3>
                                <ul className="lista-faz">
                                    {perfil.fazNoAtendimento.map(item => <li key={item}><IconeCheck />{capitalizar(item)}</li>)}
                                </ul>
                            </div>
                        )}
                        {perfil.naoFaz.length > 0 && (
                            <div>
                                <h3>Não faz</h3>
                                <ul className="lista-faz lista-nao-faz">
                                    {perfil.naoFaz.map(item => <li key={item}><IconeFechar />{capitalizar(item)}</li>)}
                                </ul>
                            </div>
                        )}
                    </div>
                </section>
            )}
        </article>
    );
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mesAno = (data) => {
    const [ano, mes] = String(data).split('-');
    return MESES[Number(mes) - 1] ? MESES[Number(mes) - 1] + ' de ' + ano : '';
};

function FichaAvaliacoes({ perfil, podeAvaliar, aoAvaliar }) {
    const primeiro = perfil.nome.split(' ')[0];
    const total = perfil.avaliacoes.length;
    const porNota = [5, 4, 3, 2, 1].map(n => ({ n, qtd: perfil.avaliacoes.filter(a => a.nota === n).length }));
    return (
        <article className="ficha-cuidador">
            {total === 0 ? (
                <section className="ficha-abertura ficha-sem-notas" aria-labelledby="ficha-notas">
                    <h2 id="ficha-notas">Ainda sem avaliações</h2>
                    <p className="ficha-texto">
                        As famílias atendidas por {primeiro} pelo AcessaMob avaliam depois do atendimento. As notas aparecem aqui.
                    </p>
                    {podeAvaliar && (
                        <button type="button" className="btn btn-primario" onClick={aoAvaliar}><IconeEstrela />Escrever a primeira avaliação</button>
                    )}
                </section>
            ) : (
                <>
                    <section className="ficha-abertura ficha-notas" aria-labelledby="ficha-notas">
                        <h2 id="ficha-notas" className="somente-leitor">Nota das famílias</h2>
                        <div className="notas-media">
                            <strong>{nota(perfil.media)}</strong>
                            <Estrelas valor={perfil.media} />
                            <p>{total === 1 ? '1 avaliação de família' : total + ' avaliações de famílias'}</p>
                        </div>
                        <ul className="notas-barras" aria-label="Quantas avaliações em cada nota">
                            {porNota.map(({ n, qtd }) => (
                                <li key={n}>
                                    <span className="notas-barras-nota">{n}<IconeEstrela /></span>
                                    <span className="notas-barras-trilho" aria-hidden="true">
                                        <span style={{ width: (qtd / total) * 100 + '%' }} />
                                    </span>
                                    <span className="notas-barras-qtd">{qtd}<span className="somente-leitor"> com {n} estrelas</span></span>
                                </li>
                            ))}
                        </ul>
                        {podeAvaliar && (
                            <button type="button" className="btn notas-escrever" onClick={aoAvaliar}><IconeEstrela />Escrever avaliação</button>
                        )}
                    </section>
                    <ul className="ficha-avaliacoes">
                        {perfil.avaliacoes.map(a => (
                            <li key={a.id}>
                                <span className="ficha-avaliacoes-inicial" aria-hidden="true">{a.autor[0]}</span>
                                <div>
                                    <div className="ficha-avaliacoes-topo">
                                        <strong>{a.autor}</strong>
                                        <Estrelas valor={a.nota} />
                                        {a.data && <time dateTime={a.data}>{mesAno(a.data)}</time>}
                                    </div>
                                    {a.comentario
                                        ? <p>{a.comentario}</p>
                                        : <p className="ficha-nota">Deu a nota sem escrever comentário.</p>}
                                </div>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </article>
    );
}

/* link do WhatsApp com a primeira mensagem pronta; o código do idoso NÃO vai junto:
   ele só passa o código depois de combinar com o cuidador */
function linkWhatsapp(numero, nomeCuidador) {
    const texto = 'Olá, ' + nomeCuidador.split(' ')[0] + '! Vi o seu perfil no AcessaMob e gostaria de conversar sobre cuidados.';
    return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(texto);
}

export default function Perfil({ id }) {
    const { perfil: papel, pode } = usePermissoes();
    const [prefs] = usePreferencias();
    /* o idoso sem ninguém na rede só conversa: pedir e avaliar dependem do vínculo */
    const sozinho = papel === 'idoso' && prefs.vinculado !== true;
    const podeSolicitar = pode('cuidadores.solicitar') && !sozinho;
    const podeAvaliar = pode('cuidadores.avaliar') && !sozinho;
    /* mensagem pelo AcessaMob: o idoso e o familiar, mesmo sem vínculo (para conhecer o cuidador antes) */
    const podeMensagem = pode('cuidadores.mensagem');
    const [perfil, setPerfil] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [naoEncontrado, setNaoEncontrado] = useState(false);
    const [tentativa, setTentativa] = useState(0);
    const [secao, setSecao] = useState('sobre');
    const [dialogo, setDialogo] = useState(null);
    const [aviso, setAviso] = useState(null);

    useEffect(() => {
        const controle = new AbortController();
        setCarregando(true);
        setErro('');
        buscarPerfil(id, controle.signal)
            .then(dados => { setPerfil(dados); document.title = 'AcessaMob | ' + dados.nome; })
            .catch(falha => {
                if (falha.name === 'AbortError') return;
                if (falha.status === 404) setNaoEncontrado(true);
                else setErro('Não foi possível carregar o perfil. Confira a conexão e tente de novo.');
            })
            .finally(() => { if (!controle.signal.aborted) setCarregando(false); });
        return () => controle.abort();
    }, [id, tentativa]);

    async function enviarSolicitacao(pedido) {
        await solicitar(pedido);
        setDialogo(null);
        setAviso({ id: Date.now(), msg: 'Solicitação enviada. A resposta de ' + perfil.nome.split(' ')[0] + ' aparece no seu Início.' });
    }

    async function enviarAvaliacao(avaliacao) {
        const atualizado = await avaliar(perfil.id, avaliacao);
        setPerfil(atualizado);
        setDialogo(null);
        setSecao('avaliacoes');
        setAviso({ id: Date.now(), msg: 'Obrigado! Sua avaliação foi publicada.' });
    }

    const voltar = <a className="voltar" href="./"><IconeVoltar />Todos os cuidadores</a>;

    return (
        <Shell tela="cuidadores" livre>
            {carregando && <>{voltar}<Estado tipo="carregando" titulo="Carregando perfil…" /></>}

            {!carregando && erro && (
                <>
                    {voltar}
                    <Estado tipo="erro" titulo="Algo deu errado" acao={
                        <button type="button" className="btn" onClick={() => setTentativa(t => t + 1)}>Tentar de novo</button>
                    }>
                        <p>{erro}</p>
                    </Estado>
                </>
            )}

            {!carregando && naoEncontrado && (
                <Estado titulo="Perfil não encontrado" acao={<a className="btn btn-primario" href="./">Ver todos os cuidadores</a>}>
                    <p>Este cuidador não está mais disponível.</p>
                </Estado>
            )}

            {!carregando && perfil && (
                <>
                    <header className="perfil-topo rolavel">
                        {voltar}
                        <div className="perfil-cartao sobre-escuro">
                            <Retrato className="perfil-foto" nome={perfil.nome} foto={perfil.fotoConta} />
                            <div className="perfil-identidade">
                                <h1>{perfil.nome}</h1>
                                <p className="perfil-nota">
                                    {perfil.media !== null ? (
                                        <><IconeEstrela /><strong>{nota(perfil.media)}</strong>
                                            <span>{perfil.totalAvaliacoes === 1 ? '1 avaliação' : perfil.totalAvaliacoes + ' avaliações'}</span></>
                                    ) : <span>Ainda sem avaliações</span>}
                                </p>
                                <ul className="perfil-fatos">
                                    {(perfil.localizacao.bairro || perfil.localizacao.cidade) && (
                                        <li><IconeLocal />{[perfil.localizacao.bairro, perfil.localizacao.cidade].filter(Boolean).join(', ')}</li>
                                    )}
                                    <li><IconeRelogio />{EXPERIENCIAS[perfil.experiencia] ? EXPERIENCIAS[perfil.experiencia] + ' de experiência' : 'Experiência não informada'}</li>
                                    {perfil.registroProfissional && <li><IconeEscudo />Registro profissional informado</li>}
                                </ul>
                            </div>
                            <div className="perfil-preco">
                                {perfil.valorDia !== null
                                    ? <><strong>{dinheiro(perfil.valorDia)}</strong><span>por dia</span></>
                                    : <span>Diária a combinar</span>}
                            </div>
                            {(perfil.whatsapp || podeMensagem || podeSolicitar || podeAvaliar) && (
                                <div className="perfil-acoes">
                                    {perfil.whatsapp && papel !== 'cuidador' && (
                                        <a className="btn btn-whatsapp" href={linkWhatsapp(perfil.whatsapp, perfil.nome)} target="_blank" rel="noopener noreferrer">
                                            <IconeConversa />Conversar no WhatsApp
                                        </a>
                                    )}
                                    {podeMensagem && (
                                        <button type="button" className={'btn ' + (perfil.whatsapp ? 'btn-contorno' : 'btn-claro')} onClick={() => setDialogo('mensagem')}>
                                            <IconeConversa />Mandar mensagem
                                        </button>
                                    )}
                                    {podeSolicitar && (
                                        <button type="button" className={'btn ' + (perfil.whatsapp ? 'btn-contorno' : 'btn-claro')} onClick={() => setDialogo('solicitar')}>
                                            <IconeAgenda />Solicitar atendimento
                                        </button>
                                    )}
                                    {podeAvaliar && (
                                        <button type="button" className="btn btn-contorno" onClick={() => setDialogo('avaliar')}>
                                            <IconeEstrela />Avaliar
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                        {perfil.whatsapp && papel !== 'cuidador' && (
                            <p className="aviso-combinar">
                                Valores, horários e o que entra no atendimento você combina direto com {perfil.nome.split(' ')[0]}.
                                O AcessaMob não participa da negociação.
                                {sozinho && <> Quando fecharem, passe <a href={TELAS.vincular}>o seu código</a> para {perfil.nome.split(' ')[0]} entrar na sua rede de apoio.</>}
                            </p>
                        )}
                    </header>


                    <div className="segmentado perfil-secoes" role="tablist" aria-label="Seções do perfil">
                        {SECOES.map(s => (
                            <button key={s.id} type="button" role="tab" id={'aba-' + s.id} aria-selected={secao === s.id}
                                aria-controls="painel-perfil" onClick={() => setSecao(s.id)}>
                                {s.rotulo}
                                {s.id === 'avaliacoes' && perfil.totalAvaliacoes > 0 && <span className="pilula-num">{perfil.totalAvaliacoes}</span>}
                            </button>
                        ))}
                    </div>

                    <section id="painel-perfil" key={secao} role="tabpanel" aria-labelledby={'aba-' + secao} className="perfil-painel rolavel">
                        {secao === 'sobre' && <FichaSobre perfil={perfil} />}
                        {secao === 'atendimento' && <FichaAtendimento perfil={perfil} />}
                        {secao === 'avaliacoes' && <FichaAvaliacoes perfil={perfil} podeAvaliar={podeAvaliar} aoAvaliar={() => setDialogo('avaliar')} />}
                    </section>

                    <Dialogo aberto={dialogo === 'solicitar'} aoFechar={() => setDialogo(null)} titulo="Solicitar atendimento"
                        descricao={'O pedido vai para ' + perfil.nome.split(' ')[0] + ', que pode aceitar ou recusar.'}>
                        <FormSolicitar perfil={perfil} aoEnviar={enviarSolicitacao} aoFechar={() => setDialogo(null)} />
                    </Dialogo>

                    <Dialogo aberto={dialogo === 'mensagem'} aoFechar={() => setDialogo(null)} className="dialogo--conversa"
                        titulo={'Conversa com ' + perfil.nome}>
                        <MensagemParaCuidador perfil={perfil}
                            aoEnviar={() => setAviso({ id: Date.now(), msg: 'Mensagem enviada para ' + perfil.nome.split(' ')[0] + '.' })} />
                    </Dialogo>

                    <Dialogo aberto={dialogo === 'avaliar'} aoFechar={() => setDialogo(null)} titulo={'Avaliar ' + perfil.nome.split(' ')[0]}
                        descricao="Sua avaliação aparece no perfil para outras famílias.">
                        <FormAvaliar aoEnviar={enviarAvaliacao} aoFechar={() => setDialogo(null)} />
                    </Dialogo>
                </>
            )}

            <Toast aviso={aviso} />
        </Shell>
    );
}
