import { useCallback, useEffect, useState } from 'react';
import { IconeAjuda, IconeCheck, IconeCuidadores, IconeTelefone, SetaDireita } from '@ds/Icones.jsx';
import { TELAS } from '@ds/navegacao.js';
import Retrato, { fotoDoIdoso } from '@ds/Retrato.jsx';
import { lerPreferencias } from '@ds/preferencias.js';
import { buscarVinculo, guardarIdosoEscolhido, sair, usarCodigoDoIdoso } from '@ds/sessao.js';

/* Tela Vincular: o idoso tem um código fixo e passa para a família e os cuidadores.
   - idoso: vê o código; as outras telas abrem quando um familiar ou cuidador usar;
   - familiar e cuidador: digitam o código do idoso e passam a acompanhar a pessoa. */

const CONFERIR_A_CADA = 15000;

/* ABCD-EFGH enquanto digita */
function formatarCodigo(valor) {
  const limpo = valor.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return limpo.length > 4 ? limpo.slice(0, 4) + '-' + limpo.slice(4) : limpo;
}

const primeiroNome = (nome = '') => nome.trim().split(/\s+/)[0];

function Pessoas({ titulo, pessoas }) {
  if (!pessoas.length) return null;
  return (
    <div className="vc-pessoas">
      <h2>{titulo}</h2>
      <ul>
        {pessoas.map((p) => (
          <li key={p.id}>
            <Retrato className="vc-inicial" nome={p.nome} foto={fotoDoIdoso(p)} letras={1} />
            <span>{p.nome}{p.papel && <small className="vc-papel">{p.papel}</small>}</span>
            <IconeCheck />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- idoso: o código para passar adiante ---------- */

function Idoso({ dados, tituloRef, conferir, conferindo }) {
  const [copiado, setCopiado] = useState(false);
  const nome = primeiroNome(lerPreferencias().nome);

  /* enquanto ninguém usou o código, confere sozinho de tempos em tempos */
  useEffect(() => {
    if (dados.vinculado) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') conferir();
    }, CONFERIR_A_CADA);
    return () => clearInterval(timer);
  }, [dados.vinculado, conferir]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(dados.codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  }

  if (!dados.codigo) {
    return (
      <>
        <h1 id="titulo-passo" ref={tituloRef} tabIndex={-1}>Sua conta ainda não tem os seus dados</h1>
        <p className="bv-sub">Peça ajuda a um familiar para terminar o cadastro.</p>
      </>
    );
  }

  return (
    <>
      <h1 id="titulo-passo" ref={tituloRef} tabIndex={-1}>
        {dados.vinculado ? 'Seu código' : `Olá${nome ? ', ' + nome : ''}! Falta só um passo`}
      </h1>
      <p className="bv-sub">
        {dados.vinculado
          ? 'Passe este código para mais alguém da família ou para um novo cuidador acompanhar você.'
          : 'Passe este código para um familiar ou para o seu cuidador. Quando ele digitar o código na conta dele, o AcessaMob abre para você.'}
      </p>

      <div className="vc-cartao">
        <p className="vc-cartao-rotulo">Seu código</p>
        <p className="vc-cartao-codigo" aria-label={'Código ' + dados.codigo.split('').join(' ')}>{dados.codigo}</p>
        <button type="button" className="btn btn-claro" onClick={copiar}>
          {copiado ? <><IconeCheck />Copiado</> : 'Copiar código'}
        </button>
        <span className="somente-leitor" role="status">{copiado ? 'Código copiado' : ''}</span>
      </div>

      {dados.vinculado ? (
        <>
          <Pessoas titulo="Quem acompanha você" pessoas={dados.rede} />
          <a className="btn btn-primario btn-bloco" href={TELAS.inicio}>Ir para o Início<SetaDireita /></a>
        </>
      ) : (
        <>
          <ol className="vc-passos">
            <li>
              <span className="vc-passo-icone" aria-hidden="true"><IconeTelefone /></span>
              <span>Mande o código por mensagem ou leia por telefone para quem vai acompanhar você.</span>
            </li>
            <li>
              <span className="vc-passo-icone" aria-hidden="true"><IconeCheck /></span>
              <span>A pessoa digita o código na conta dela, em <strong>Vincular idoso</strong>.</span>
            </li>
          </ol>
          <div className="vc-espera" role="status">
            <span className="girando" aria-hidden="true" />
            <p>Esperando alguém usar o código. Esta tela atualiza sozinha.</p>
            <button type="button" className="btn btn-texto" onClick={conferir} disabled={conferindo}>
              {conferindo ? 'Conferindo…' : 'Conferir agora'}
            </button>
          </div>
          <a className="vc-cuidadores" href={TELAS.cuidadores}>
            <span className="vc-cuidadores-icone" aria-hidden="true"><IconeCuidadores /></span>
            <span className="vc-cuidadores-texto">
              <strong>Ainda não tem um cuidador?</strong>
              <span>Conheça os cuidadores do AcessaMob e converse com eles por mensagem, aqui mesmo. Quando combinarem, passe este código.</span>
            </span>
            <SetaDireita />
          </a>
          <p className="vc-ajuda"><IconeAjuda />Quem vai acompanhar você ainda não tem conta? Peça para criar a conta de familiar ou de cuidador no AcessaMob.</p>
        </>
      )}
    </>
  );
}

/* ---------- familiar e cuidador: digitar o código do idoso ---------- */

function Acompanhante({ dados, setDados, tituloRef }) {
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [novo, setNovo] = useState(null);
  const nome = primeiroNome(lerPreferencias().nome);
  const cuidador = dados.papel === 'cuidador';

  async function enviar(e) {
    e.preventDefault();
    if (codigo.replace('-', '').length !== 8) {
      setErro('O código tem 8 letras e números. Confira e digite de novo.');
      document.getElementById('vc-codigo')?.focus();
      return;
    }
    setEnviando(true);
    try {
      const resposta = await usarCodigoDoIdoso(codigo);
      setDados(resposta);
      setNovo(resposta.idosoNovo);
      guardarIdosoEscolhido(resposta.idosoNovo.id);
      setCodigo('');
      setErro('');
    } catch (falha) {
      setErro(falha.message);
      document.getElementById('vc-codigo')?.focus();
    } finally {
      setEnviando(false);
    }
  }

  /* acabou de ligar: só a confirmação e o botão para entrar */
  if (novo) {
    return (
      <div className="vc-pronto">
        <span className="vc-pronto-icone" aria-hidden="true"><IconeCheck /></span>
        <h1 id="titulo-passo" ref={tituloRef} tabIndex={-1}>Pronto, {nome || 'tudo certo'}!</h1>
        <p className="bv-sub">Agora você acompanha {primeiroNome(novo.nome)}.</p>
        <a className="btn btn-primario btn-bloco vc-grande" href={cuidador ? TELAS.escolher : TELAS.inicio}>
          {cuidador ? 'Escolher quem cuidar agora' : 'Começar a usar'}<SetaDireita />
        </a>
        <button type="button" className="btn btn-texto" onClick={() => setNovo(null)}>Acompanhar mais um idoso</button>
      </div>
    );
  }

  return (
    <>
      <h1 id="titulo-passo" ref={tituloRef} tabIndex={-1}>
        {dados.vinculado ? 'Idosos que você acompanha' : `Olá${nome ? ', ' + nome : ''}! Falta só um passo`}
      </h1>
      <p className="bv-sub">
        {dados.vinculado
          ? 'Para acompanhar mais alguém, digite o código dessa pessoa.'
          : cuidador
            ? 'Digite o código do idoso que você atende. Assim você acompanha os remédios e a agenda dele.'
            : 'Digite o código da pessoa que você cuida. Assim você acompanha os remédios e a agenda dela.'}
      </p>

      <Pessoas titulo="Você acompanha" pessoas={dados.idosos} />
      {dados.vinculado && (
        <a className="btn btn-primario btn-bloco" href={cuidador ? TELAS.escolher : TELAS.inicio}>
          {cuidador ? 'Escolher quem cuidar agora' : 'Ir para o Início'}<SetaDireita />
        </a>
      )}

      {!dados.vinculado && (
        <ol className="vc-passos">
          <li>
            <span className="vc-passo-icone" aria-hidden="true"><IconeTelefone /></span>
            <span>Peça o código ao idoso. Ele aparece na conta dele, em <strong>Meu código</strong>.</span>
          </li>
          <li>
            <span className="vc-passo-icone" aria-hidden="true"><IconeCheck /></span>
            <span>Digite o código aqui embaixo e toque em <strong>Vincular</strong>.</span>
          </li>
        </ol>
      )}

      <form className="vc-form" onSubmit={enviar} noValidate>
        <label htmlFor="vc-codigo">Código do idoso</label>
        <input id="vc-codigo" className="vc-entrada" type="text" autoComplete="off" autoCapitalize="characters" spellCheck="false"
          maxLength="9" placeholder="ABCD-EFGH" value={codigo} aria-invalid={erro ? 'true' : undefined}
          aria-describedby={erro ? 'vc-erro' : 'vc-dica'}
          onChange={(e) => { setCodigo(formatarCodigo(e.target.value)); setErro(''); }} />
        {erro
          ? <p className="campo-erro vc-erro" id="vc-erro" role="alert">{erro}</p>
          : <p className="bv-dica" id="vc-dica">São 8 letras e números. Não precisa digitar o traço.</p>}
        <button type="submit" className={'btn btn-bloco vc-grande' + (dados.vinculado ? '' : ' btn-primario')} disabled={enviando}>
          {enviando ? 'Vinculando…' : dados.vinculado ? 'Vincular mais um idoso' : 'Vincular'}
        </button>
      </form>

      {!dados.vinculado && !cuidador && (
        <p className="vc-ajuda"><IconeAjuda />A pessoa não tem conta no AcessaMob? <a href={TELAS.inicio}>Cadastre os dados dela você mesmo</a>.</p>
      )}
      {!dados.vinculado && cuidador && (
        <a className="vc-cuidadores vc-cuidadores--depois" href={TELAS.conta}>
          <span className="vc-cuidadores-icone" aria-hidden="true"><IconeCuidadores /></span>
          <span className="vc-cuidadores-texto">
            <strong>Ainda não atende ninguém pelo AcessaMob?</strong>
            <span>Conte sobre o seu trabalho no seu perfil. Idosos e famílias encontram você na lista de cuidadores e mandam mensagem pelo AcessaMob.</span>
          </span>
          <SetaDireita />
        </a>
      )}
      {!dados.vinculado && cuidador && (
        <p className="vc-ajuda"><IconeAjuda />O idoso ainda não tem conta? Ele ou alguém da família cria a conta e passa o código para você.</p>
      )}
    </>
  );
}

export default function Vincular({ tituloRef }) {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  const [conferindo, setConferindo] = useState(false);

  const conferir = useCallback(async () => {
    setConferindo(true);
    try {
      setDados(await buscarVinculo());
      setErro('');
    } catch (falha) {
      setErro(falha.message || 'Não foi possível carregar.');
    } finally {
      setConferindo(false);
    }
  }, []);

  useEffect(() => {
    conferir();
  }, [conferir]);

  function encerrar() {
    sair().catch((e) => window.alert('Não foi possível sair. ' + e.message));
  }

  let conteudo;
  if (!dados && erro) {
    conteudo = (
      <>
        <h1 id="titulo-passo" ref={tituloRef} tabIndex={-1}>Não foi possível carregar</h1>
        <p className="erro-form" role="alert">{erro}</p>
        <button type="button" className="btn btn-primario btn-bloco" onClick={conferir}>Tentar de novo</button>
      </>
    );
  } else if (!dados) {
    conteudo = (
      <div className="estado estado--carregando" role="status">
        <span className="girando" aria-hidden="true" />
        <p ref={tituloRef} tabIndex={-1}>Carregando…</p>
      </div>
    );
  } else if (dados.papel === 'idoso') {
    conteudo = <Idoso dados={dados} tituloRef={tituloRef} conferir={conferir} conferindo={conferindo} />;
  } else {
    conteudo = <Acompanhante dados={dados} setDados={setDados} tituloRef={tituloRef} />;
  }

  return (
    <section className="bv-largo vc" aria-labelledby="titulo-passo">
      {conteudo}
      <div className="bv-outro">
        <button type="button" className="btn btn-texto" onClick={encerrar}>Sair da conta</button>
      </div>
    </section>
  );
}
