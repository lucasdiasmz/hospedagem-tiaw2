import { useEffect, useState } from 'react';
import Acessibilidade from './Acessibilidade.jsx';
import Retrato from './Retrato.jsx';
import Dialogo from './Dialogo.jsx';
import {
  IconeAgenda, IconeCuidadores, IconeInicio, IconeLinhaDoTempo,
  IconeConversa, IconeEscudo, IconeMenu, IconePerfis, IconePilula, IconeSair, IconeTarefas,
} from './Icones.jsx';
import { LOCAL, SITE_UNICO, TELAS } from './navegacao.js';
import { usePreferencias, useUsuario } from './preferencias.js';
import { NOMES_PERFIL, PERFIS_COM_VINCULO, usePermissoes } from './permissoes.js';
import { buscarVinculo, irParaEntrada, sair } from './sessao.js';
import { AvisoMensagens, useConversas } from './Conversas.jsx';
import { Estado } from './Componentes.jsx';
import Logo from './Logo.jsx';

/* Estrutura comum de todas as telas (mobile-first):
   - celular e tablet: barra do topo com a marca, conteúdo e barra de abas embaixo com as
     4 telas mais usadas + "Mais" (folha com as outras telas, atalhos e acessibilidade);
   - computador (≥ 1024 px): menu lateral claro, em grupos, com tudo à vista e o conteúdo preso à altura da
     janela (.palco); cada tela escolhe qual lista rola por dentro (.rolavel).
   Props: tela (id do item ativo), usuario ({ nome, tipo }), atalhos (ações que, no celular, só existem na folha "Mais": [{ rotulo, Icone, aoClicar | href }]),
   permissao (id da tela para conferir o acesso, quando difere de "tela"; ex.: cadastro de medicamentos).
   O menu mostra só as telas do perfil (permissoes.js); uma tela proibida mostra um aviso.
   Quem ainda não escolheu um perfil vai para as boas-vindas. */

const ITENS = [
  { id: 'inicio', rotulo: 'Início', curto: 'Início', Icone: IconeInicio, href: TELAS.inicio, grupo: 'Rotina', aba: true },
  { id: 'agenda', rotulo: 'Agenda', curto: 'Agenda', Icone: IconeAgenda, href: TELAS.agenda, grupo: 'Rotina', aba: true },
  { id: 'medicamentos', rotulo: 'Medicamentos', curto: 'Remédios', Icone: IconePilula, href: TELAS.medicamentos, grupo: 'Rotina', aba: true },
  { id: 'tarefas', rotulo: 'Tarefas', curto: 'Tarefas', Icone: IconeTarefas, href: TELAS.tarefas, grupo: 'Rotina', aba: true },
  { id: 'linha-do-tempo', rotulo: 'Linha do tempo', Icone: IconeLinhaDoTempo, href: TELAS.linhaDoTempo, grupo: 'Pessoa cuidada' },
  { id: 'perfis', rotulo: 'Perfil do idoso', Icone: IconePerfis, href: TELAS.perfis, grupo: 'Pessoa cuidada' },
  { id: 'cuidadores', rotulo: 'Cuidadores', Icone: IconeCuidadores, href: TELAS.cuidadores, grupo: 'Rede' },
  { id: 'vincular', rotulo: 'Vínculo', Icone: IconeEscudo, href: TELAS.vincular, grupo: 'Rede' },
  { id: 'mensagens', rotulo: 'Mensagens', Icone: IconeConversa, href: TELAS.mensagens, grupo: 'Rede' },
];

/* o item Vincular muda de nome: o cuidador vê o código dele; o idoso, os cuidadores dele */
const ROTULO_VINCULAR = { idoso: 'Meu código', cuidador: 'Vincular idoso', cliente: 'Vincular idoso' };
/* o cuidador recebe pedidos de conversa; a família vê as conversas dela */
const ROTULO_MENSAGENS = { idoso: 'Mensagens', cuidador: 'Solicitações de mensagem', cliente: 'Mensagens' };

/* número no item Mensagens: pedidos ainda sem resposta (cuidador) e conversas com mensagem não lida */
function contarNovas(conversas, perfil) {
  return (conversas || []).filter((c) => c.naoLidas > 0 || c.recusaNova || (perfil === 'cuidador' && c.status === 'pendente')).length;
}

function Contador({ conversas, perfil }) {
  const n = contarNovas(conversas, perfil);
  if (!n) return null;
  return <span className="menu-contador" aria-label={n === 1 ? '1 nova' : n + ' novas'}>{n}</span>;
}

const GRUPOS = ['Rotina', 'Pessoa cuidada', 'Rede'];

function primeiroNome(nome = '') {
  return nome.trim().split(/\s+/)[0] || '';
}

function Marca({ compacta = false }) {
  return (
    <a className={'marca' + (compacta ? ' marca--compacta' : '')} href={TELAS.inicio}>
      <span className="marca-logo"><Logo /></span>
      <span>
        <span className="marca-nome">AcessaMob</span>
        {!compacta && <small className="marca-slogan">Mais cuidado, todos os dias.</small>}
      </span>
    </a>
  );
}

function Atalho({ atalho, aoUsar }) {
  const { rotulo, Icone, aoClicar, href } = atalho;
  const conteudo = (
    <>
      {Icone && <Icone />}
      <span>{rotulo}</span>
    </>
  );
  if (href) return <a className="atalho" href={href}>{conteudo}</a>;
  return (
    <button type="button" className="atalho" onClick={() => { aoUsar?.(); aoClicar?.(); }}>
      {conteudo}
    </button>
  );
}

/* o cartão leva ao perfil de quem está logado: o idoso ao Perfil dele; familiar e cuidador ao Meu perfil */
function CartaoUsuario({ usuario, perfil, foto, aoSair }) {
  if (!usuario?.nome) return null;
  return (
    <div className="usuario">
      <a className="usuario-link" href={perfil === 'idoso' ? TELAS.perfis : TELAS.conta}
        aria-label={'Abrir o seu perfil: ' + usuario.nome}>
        <Retrato className="avatar" nome={usuario.nome} foto={foto} letras={1} />
        <span className="usuario-texto">
          <strong>{usuario.nome}</strong>
          <small>{NOMES_PERFIL[perfil]}</small>
        </span>
      </a>
      <button type="button" className="usuario-sair" aria-label="Sair da conta" onClick={aoSair}>
        <IconeSair />
        Sair
      </button>
    </div>
  );
}

/* com um endereço por tela o cookie do perfil não é compartilhado, e redirecionar daria volta sem fim */
const EXIGE_PERFIL = SITE_UNICO || LOCAL;

export default function Shell({ tela, permissao = tela, usuario: usuarioApi, atalhos = [], livre = false, children }) {
  const [maisAberto, setMaisAberto] = useState(false);
  const usuario = useUsuario(usuarioApi);
  const { perfil, podeVer } = usePermissoes();
  const [prefs] = usePreferencias();
  const semPerfil = EXIGE_PERFIL && !prefs.perfil;
  const { conversas } = useConversas();

  useEffect(() => {
    if (semPerfil) irParaEntrada();
  }, [semPerfil]);

  /* idoso e cuidador sem vínculo vão para a tela Vincular (o familiar não fica travado); sem a informação guardada
     (sessão antiga), pergunta ao servidor. Quem barra de verdade são as APIs. */
  const semVinculo = EXIGE_PERFIL && !semPerfil && PERFIS_COM_VINCULO.includes(perfil) && prefs.vinculado !== true;
  /* livre: a tela abre mesmo sem vínculo (Cuidadores: o idoso sozinho conhece cuidadores antes de passar o código) */
  const travado = semVinculo && !livre;
  /* o vínculo guardado pode ter ficado velho (o idoso tirou todos da rede, ou o cuidador foi removido):
     confere uma vez ao abrir a tela; se acabou, o efeito abaixo leva para a tela Vincular */
  const conferirVinculo = EXIGE_PERFIL && !semPerfil && PERFIS_COM_VINCULO.includes(perfil) && prefs.vinculado === true;
  useEffect(() => {
    if (conferirVinculo) buscarVinculo().catch(() => {});
  }, [conferirVinculo]);

  useEffect(() => {
    if (!semVinculo) return;
    if (prefs.vinculado === false) {
      if (!livre) window.location.replace(TELAS.vincular);
    } else {
      buscarVinculo().catch(() => { if (!livre) window.location.replace(TELAS.vincular); });
    }
  }, [semVinculo, livre, prefs.vinculado]);

  const itens = ITENS.filter((i) => podeVer(i.id))
    /* sem vínculo, o menu mostra só o que já abre: os cuidadores, o código e as mensagens */
    .filter((i) => !semVinculo || ['cuidadores', 'vincular', 'mensagens'].includes(i.id))
    .map((i) => (i.id === 'vincular' ? { ...i, rotulo: ROTULO_VINCULAR[perfil] } : i))
    .map((i) => (i.id === 'mensagens' ? { ...i, rotulo: ROTULO_MENSAGENS[perfil] } : i))
    /* para o próprio idoso, o perfil é só "Perfil" */
    .map((i) => (i.id === 'perfis' && perfil === 'idoso' ? { ...i, rotulo: 'Perfil' } : i));
  const abas = itens.filter((i) => i.aba);
  const atualNoMais = itens.some((i) => !i.aba && i.id === tela);
  const liberada = podeVer(permissao);
  const visiveis = liberada ? atalhos : [];

  /* sair pede rede: só o servidor apaga o cookie da sessão */
  function encerrar() {
    sair().catch((e) => window.alert('Não foi possível sair. ' + e.message));
  }

  if (semPerfil) return <Estado tipo="carregando" titulo="Abrindo as boas-vindas…" />;
  if (travado) return <Estado tipo="carregando" titulo="Conferindo o seu vínculo…" />;

  return (
    <div className="shell">
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>

      {/* computador: menu lateral */}
      <aside className="lateral" aria-label="Menu">
        <Marca />
        <nav className="lateral-menu" aria-label="Navegação principal">
          {GRUPOS.map((grupo) => {
            const doGrupo = itens.filter((i) => i.grupo === grupo);
            if (!doGrupo.length) return null;
            return (
              <div key={grupo} className="lateral-grupo" role="group" aria-label={grupo}>
                <p className="lateral-rotulo" aria-hidden="true">{grupo}</p>
                <ul>
                  {doGrupo.map(({ id, rotulo, Icone, href }) => (
                    <li key={id}>
                      <a href={href} className="lateral-item" aria-current={id === tela ? 'page' : undefined}>
                        <Icone />
                        <span>{rotulo}</span>
                        {id === 'mensagens' && <Contador conversas={conversas} perfil={perfil} />}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        {tela === 'inicio' && <Acessibilidade />}

        <CartaoUsuario usuario={usuario} perfil={perfil} foto={perfil === 'idoso' ? prefs.fotoIdoso : prefs.fotoUsuario} aoSair={encerrar} />
      </aside>

      {/* celular: barra do topo */}
      <header className="topo">
        <Marca compacta />
        <button type="button" className="topo-perfil" onClick={() => setMaisAberto(true)} aria-label="Abrir menu e acessibilidade">
          {usuario?.nome
            ? <Retrato className="avatar" nome={usuario.nome} foto={perfil === 'idoso' ? prefs.fotoIdoso : prefs.fotoUsuario} letras={1} />
            : <IconeMenu />}
          {usuario?.nome && <span className="topo-nome">{primeiroNome(usuario.nome)}</span>}
        </button>
      </header>

      <div className="palco">
        <main id="conteudo" className="conteudo" tabIndex={-1}>
          {liberada ? children : (
            <Estado
              titulo="Esta tela não faz parte do seu perfil"
              acao={<a className="btn btn-primario" href={TELAS.inicio}>Ir para o Início</a>}
            >
              <p>
                Você está usando o AcessaMob como <strong>{NOMES_PERFIL[perfil].toLowerCase()}</strong>.
              </p>
            </Estado>
          )}
        </main>
      </div>

      {/* celular: abas de baixo */}
      <nav className="abas" aria-label="Navegação principal" style={{ '--abas-n': abas.length + 1 }}>
        {abas.map(({ id, curto, Icone, href }) => (
          <a key={id} href={href} className="aba" aria-current={id === tela ? 'page' : undefined}>
            <Icone />
            <span>{curto}</span>
          </a>
        ))}
        <button
          type="button"
          className="aba"
          aria-haspopup="dialog"
          aria-current={atualNoMais ? 'page' : undefined}
          onClick={() => setMaisAberto(true)}
        >
          <IconeMenu />
          <span>Mais</span>
          {podeVer('mensagens') && contarNovas(conversas, perfil) > 0 && <span className="aba-ponto" aria-label="Mensagens novas" />}
        </button>
      </nav>

      <Dialogo aberto={maisAberto} aoFechar={() => setMaisAberto(false)} titulo="Menu" className="dialogo--menu">
        <nav aria-label="Outras telas">
          <ul className="menu-mais">
            {itens.filter((i) => !i.aba).map(({ id, rotulo, Icone, href }) => (
              <li key={id}>
                <a href={href} className="menu-mais-item" aria-current={id === tela ? 'page' : undefined}>
                  <span className="menu-mais-icone"><Icone /></span>
                  <span>{rotulo}</span>
                  {id === 'mensagens' && <Contador conversas={conversas} perfil={perfil} />}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {visiveis.length > 0 && (
          <div className="menu-atalhos">
            {visiveis.map((a) => <Atalho key={a.rotulo} atalho={a} aoUsar={() => setMaisAberto(false)} />)}
          </div>
        )}

        {tela === 'inicio' && <Acessibilidade />}

        <CartaoUsuario usuario={usuario} perfil={perfil} foto={perfil === 'idoso' ? prefs.fotoIdoso : prefs.fotoUsuario} aoSair={encerrar} />
      </Dialogo>

      {/* o cuidador respondeu: aviso em qualquer tela, para o idoso e o familiar */}
      {perfil !== 'cuidador' && <AvisoMensagens />}
    </div>
  );
}
