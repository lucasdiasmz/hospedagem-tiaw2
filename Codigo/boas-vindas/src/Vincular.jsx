import { useCallback, useEffect, useState } from 'react';
import { IconeCheck, SetaDireita } from '@ds/Icones.jsx';
import { TELAS } from '@ds/navegacao.js';
import { buscarVinculo, sair, usarCodigoDoCuidador } from '@ds/sessao.js';
import { Campo, focarErro } from './componentes.jsx';

/* Tela Vincular: idoso e cuidador se ligam por um código antes de usar o resto do AcessaMob.
   - cuidador: mostra o código fixo dele, para passar aos idosos; libera quando um idoso usar;
   - idoso: digita o código do cuidador; libera na hora. */

const CONFERIR_A_CADA = 15000;

/* ABCD-EFGH enquanto digita */
function formatarCodigo(valor) {
  const limpo = valor.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return limpo.length > 4 ? limpo.slice(0, 4) + '-' + limpo.slice(4) : limpo;
}

const primeiroNome = (nome = '') => nome.trim().split(/\s+/)[0];

function Lista({ titulo, nomes }) {
  if (!nomes.length) return null;
  return (
    <div className="vc-lista">
      <h2>{titulo}</h2>
      <ul>
        {nomes.map((n) => <li key={n.id}><IconeCheck />{n.nome}</li>)}
      </ul>
    </div>
  );
}

function IrParaInicio({ texto = 'Ir para o Início' }) {
  return <a className="btn btn-primario btn-bloco" href={TELAS.inicio}>{texto}<SetaDireita /></a>;
}

function Cuidador({ dados, tituloRef, conferir, conferindo }) {
  const [copiado, setCopiado] = useState(false);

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

  return (
    <>
      <h1 id="titulo-passo" ref={tituloRef} tabIndex={-1}>Seu código de vínculo</h1>
      <p className="bv-sub">
        {dados.vinculado
          ? 'Passe este código para cada novo idoso que você atender. Ele digita o código na conta dele.'
          : 'Passe este código para o idoso que você atende. Assim que ele digitar o código na conta dele, o AcessaMob fica liberado para você.'}
      </p>

      <div className="vc-codigo">
        <span className="vc-codigo-rotulo">Seu código</span>
        <strong className="vc-codigo-valor" aria-label={'Código ' + dados.codigo.split('').join(' ')}>{dados.codigo}</strong>
        <button type="button" className="btn" onClick={copiar}>{copiado ? 'Copiado!' : 'Copiar código'}</button>
        <span className="somente-leitor" role="status">{copiado ? 'Código copiado' : ''}</span>
      </div>

      {dados.vinculado ? (
        <>
          <Lista titulo="Idosos que usaram o seu código" nomes={dados.idosos} />
          <IrParaInicio />
        </>
      ) : (
        <div className="vc-espera" role="status">
          <span className="girando" aria-hidden="true" />
          <p><strong>Nenhum idoso usou o seu código ainda.</strong> Esta tela se atualiza sozinha quando isso acontecer.</p>
          <button type="button" className="btn btn-texto" onClick={conferir} disabled={conferindo}>
            {conferindo ? 'Conferindo…' : 'Conferir agora'}
          </button>
        </div>
      )}
    </>
  );
}

function Idoso({ dados, setDados, tituloRef }) {
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [novo, setNovo] = useState('');

  async function enviar(e) {
    e.preventDefault();
    const formulario = e.currentTarget;
    if (codigo.replace('-', '').length !== 8) {
      setErro('O código tem 8 letras e números.');
      focarErro(formulario);
      return;
    }
    setEnviando(true);
    try {
      const resposta = await usarCodigoDoCuidador(codigo);
      setDados(resposta);
      setNovo(resposta.cuidadorNovo);
      setCodigo('');
      setErro('');
    } catch (falha) {
      setErro(falha.message);
      focarErro(formulario);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <h1 id="titulo-passo" ref={tituloRef} tabIndex={-1}>
        {dados.vinculado ? 'Seus cuidadores' : 'Ligue sua conta ao seu cuidador'}
      </h1>
      <p className="bv-sub">
        {dados.vinculado
          ? 'Para ligar mais um cuidador, digite o código dele aqui embaixo.'
          : 'Peça ao seu cuidador o código que aparece na conta dele. Quando você digitar o código, o AcessaMob fica liberado.'}
      </p>

      {novo && (
        <p className="vc-pronto" role="status">
          <IconeCheck /><span><strong>Pronto!</strong> Agora {primeiroNome(novo)} acompanha os seus cuidados.</span>
        </p>
      )}

      <Lista titulo="Ligados a você" nomes={dados.cuidadores} />

      {dados.vinculado && <IrParaInicio texto={novo ? 'Começar a usar' : 'Ir para o Início'} />}

      <form className="formulario vc-form" onSubmit={enviar} noValidate>
        <Campo rotulo="Código do cuidador" type="text" autoComplete="off" autoCapitalize="characters" spellCheck="false"
          inputMode="text" maxLength="9" placeholder="ABCD-EFGH" value={codigo} erro={erro}
          onChange={(e) => { setCodigo(formatarCodigo(e.target.value)); setErro(''); }} />
        <button type="submit" className={'btn btn-bloco' + (dados.vinculado ? '' : ' btn-primario')} disabled={enviando}>
          {enviando ? 'Ligando…' : dados.vinculado ? 'Ligar outro cuidador' : 'Ligar ao cuidador'}
        </button>
      </form>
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

  /* o familiar não tem vínculo para fazer */
  useEffect(() => {
    if (dados?.papel === 'cliente') window.location.replace(TELAS.inicio);
  }, [dados]);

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
  } else if (!dados || dados.papel === 'cliente') {
    conteudo = (
      <div className="estado estado--carregando" role="status">
        <span className="girando" aria-hidden="true" />
        <p ref={tituloRef} tabIndex={-1}>Carregando…</p>
      </div>
    );
  } else if (dados.papel === 'cuidador') {
    conteudo = <Cuidador dados={dados} tituloRef={tituloRef} conferir={conferir} conferindo={conferindo} />;
  } else {
    conteudo = <Idoso dados={dados} setDados={setDados} tituloRef={tituloRef} />;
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
