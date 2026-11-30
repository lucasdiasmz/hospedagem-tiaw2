/* mensagens.html: para o cuidador, "Solicitações de mensagem" (lê o pedido da família, aceita ou recusa
   e responde); para o idoso e o familiar, "Mensagens" (as conversas com cuidadores). */
import { useState } from 'react';
import Shell from '@ds/Shell.jsx';
import Toast from '@ds/Toast.jsx';
import Retrato from '@ds/Retrato.jsx';
import { Estado, PaginaTopo } from '@ds/Componentes.jsx';
import { IconeCheck, IconeFechar } from '@ds/Icones.jsx';
import { TELAS } from '@ds/navegacao.js';
import { usePermissoes } from '@ds/permissoes.js';
import {
    Conversa, DialogoConversa, Mensagens as ListaDeMensagens, fotoDaFamilia, nomeDoOutro, papelDaFamilia, primeiroNome, quando,
    recarregarConversas, responderConversa, useConversas
} from '@ds/Conversas.jsx';

const SITUACAO = {
    pendente: { rotulo: 'Aguardando resposta', classe: 'tag--ambar' },
    aceita: { rotulo: 'Conversa aceita', classe: 'tag--verde' },
    recusada: { rotulo: 'Recusada', classe: '' }
};

/* pedido de conversa ainda sem resposta: o cuidador lê, responde e aceita, ou recusa */
function Pedido({ conversa, aoResponder }) {
    const [texto, setTexto] = useState('');
    const [recusando, setRecusando] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState('');
    const nome = primeiroNome(conversa.familia.nome);

    async function responder(aceitar) {
        setEnviando(true);
        setErro('');
        try {
            await aoResponder(conversa, aceitar, texto.trim());
        } catch (falha) {
            setErro(falha.message);
            setEnviando(false);
        }
    }

    return (
        <li className="pedido card">
            <header className="pedido-cabeca">
                <Retrato className="avatar" nome={conversa.familia.nome} foto={fotoDaFamilia(conversa)} />
                <div>
                    <h3>{conversa.familia.nome}</h3>
                    <p>{papelDaFamilia(conversa.familia.papel)}. Escreveu {quando(conversa.criadaEm)}.</p>
                </div>
            </header>

            <ListaDeMensagens conversa={conversa} />

            {recusando ? (
                <div className="pedido-recusa" role="group" aria-label="Confirmar recusa">
                    <p>Recusar a conversa com {nome}? {nome} recebe um aviso de que você não pode conversar agora.</p>
                    {erro && <p className="erro-form" role="alert">{erro}</p>}
                    <div className="pedido-botoes">
                        <button type="button" className="btn" onClick={() => setRecusando(false)} disabled={enviando}>Voltar</button>
                        <button type="button" className="btn btn-perigo" onClick={() => responder(false)} disabled={enviando}>
                            <IconeFechar />{enviando ? 'Recusando…' : 'Recusar conversa'}
                        </button>
                    </div>
                </div>
            ) : (
                <form className="pedido-resposta" onSubmit={(e) => { e.preventDefault(); responder(true); }}>
                    <label className="campo">
                        <span>Sua resposta para {nome} <small>(opcional)</small></span>
                        <textarea rows="3" maxLength="500" value={texto} onChange={(e) => setTexto(e.target.value)}
                            placeholder="Ex.: Olá! Posso conversar sim. Qual horário fica melhor?" />
                    </label>
                    {erro && <p className="erro-form" role="alert">{erro}</p>}
                    <div className="pedido-botoes">
                        <button type="button" className="btn" onClick={() => setRecusando(true)} disabled={enviando}>Recusar</button>
                        <button type="submit" className="btn btn-primario" disabled={enviando}>
                            <IconeCheck />{enviando ? 'Enviando…' : texto.trim() ? 'Aceitar e responder' : 'Aceitar'}
                        </button>
                    </div>
                </form>
            )}
        </li>
    );
}

/* uma conversa na lista: quem é, a última mensagem e se há novidade */
function LinhaConversa({ conversa, aoAbrir }) {
    const nome = nomeDoOutro(conversa);
    const ultima = conversa.mensagens[conversa.mensagens.length - 1];
    const situacao = SITUACAO[conversa.status];
    const novidade = conversa.naoLidas > 0 || conversa.recusaNova;
    return (
        <li>
            <button type="button" className={'conversa-linha' + (novidade ? ' conversa-linha--nova' : '')} onClick={() => aoAbrir(conversa.id)}>
                <Retrato className="avatar" nome={nome} foto={conversa.lado === 'familia' ? conversa.cuidador.fotoConta : fotoDaFamilia(conversa)} />
                <span className="conversa-linha-texto">
                    <span className="conversa-linha-topo">
                        <strong>{nome}</strong>
                        <time dateTime={conversa.atualizadaEm}>{quando(conversa.atualizadaEm)}</time>
                    </span>
                    {ultima && <span className="conversa-linha-previa">{ultima.de === conversa.lado ? 'Você: ' : ''}{ultima.texto}</span>}
                    <span className="conversa-linha-rodape">
                        {conversa.lado === 'familia' && <span className={'tag ' + situacao.classe}>{situacao.rotulo}</span>}
                        {conversa.naoLidas > 0 && (
                            <span className="menu-contador" aria-label={conversa.naoLidas === 1 ? '1 mensagem nova' : conversa.naoLidas + ' mensagens novas'}>
                                {conversa.naoLidas}
                            </span>
                        )}
                    </span>
                </span>
            </button>
        </li>
    );
}

export default function Mensagens() {
    const { perfil } = usePermissoes();
    const cuidador = perfil === 'cuidador';
    const { conversas, erro } = useConversas();
    const [abertaId, setAbertaId] = useState(null);
    const [aviso, setAviso] = useState(null);
    const aberta = abertaId && (conversas || []).find(c => c.id === abertaId);

    async function responder(conversa, aceitar, texto) {
        await responderConversa(conversa.id, aceitar, texto);
        const nome = primeiroNome(conversa.familia.nome);
        setAviso({ id: Date.now(), msg: aceitar ? (texto ? 'Resposta enviada para ' + nome + '.' : 'Conversa com ' + nome + ' aceita.') : 'Conversa recusada.' });
        if (aceitar) setAbertaId(conversa.id);
    }

    const pendentes = cuidador ? (conversas || []).filter(c => c.status === 'pendente') : [];
    const outras = (conversas || []).filter(c => !cuidador || c.status !== 'pendente');

    return (
        <Shell tela="mensagens" livre>
            <PaginaTopo
                titulo={cuidador ? 'Solicitações de mensagem' : 'Mensagens'}
                subtitulo={cuidador
                    ? 'Famílias que querem conversar com você. Leia o pedido, aceite ou recuse, e responda.'
                    : 'Suas conversas com cuidadores. Para falar com alguém novo, abra o perfil e toque em Mandar mensagem.'}
            />

            {conversas === null && !erro && <Estado tipo="carregando" titulo="Carregando mensagens…" />}

            {conversas === null && erro && (
                <Estado tipo="erro" titulo="Não foi possível carregar as mensagens" acao={
                    <button type="button" className="btn" onClick={recarregarConversas}>Tentar de novo</button>
                }>
                    <p>{erro}</p>
                </Estado>
            )}

            {conversas && conversas.length === 0 && (
                <Estado titulo={cuidador ? 'Nenhum pedido de conversa ainda' : 'Nenhuma conversa ainda'}
                    acao={cuidador ? null : <a className="btn btn-primario" href={TELAS.cuidadores}>Encontrar cuidadores</a>}>
                    <p>{cuidador
                        ? 'Quando uma família escrever pelo seu perfil, o pedido aparece aqui.'
                        : 'Escolha um cuidador e mande uma mensagem pelo perfil dele.'}</p>
                </Estado>
            )}

            {conversas && conversas.length > 0 && (
                <div className="mensagens rolavel">
                    {cuidador && pendentes.length > 0 && (
                        <section aria-labelledby="titulo-pendentes">
                            <div className="secao-cabeca">
                                <h2 id="titulo-pendentes">Aguardando sua resposta</h2>
                                <p>{pendentes.length === 1 ? '1 pedido' : pendentes.length + ' pedidos'}</p>
                            </div>
                            <ul className="pedidos">
                                {pendentes.map(c => <Pedido key={c.id} conversa={c} aoResponder={responder} />)}
                            </ul>
                        </section>
                    )}

                    {outras.length > 0 && (
                        <section aria-labelledby="titulo-conversas">
                            <div className="secao-cabeca">
                                <h2 id="titulo-conversas">Conversas</h2>
                            </div>
                            <ul className="conversas-lista">
                                {outras.map(c => <LinhaConversa key={c.id} conversa={c} aoAbrir={setAbertaId} />)}
                            </ul>
                        </section>
                    )}
                </div>
            )}

            <DialogoConversa aberto={Boolean(aberta)} aoFechar={() => setAbertaId(null)}
                titulo={aberta ? 'Conversa com ' + nomeDoOutro(aberta) : 'Conversa'}
                descricao={aberta && aberta.lado === 'cuidador' ? papelDaFamilia(aberta.familia.papel) : undefined}>
                {aberta && <Conversa conversa={aberta} />}
            </DialogoConversa>

            <Toast aviso={aviso} />
        </Shell>
    );
}
