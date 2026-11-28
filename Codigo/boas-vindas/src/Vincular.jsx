import { useCallback, useEffect, useState } from 'react';
import { IconeAjuda, IconeCheck, IconeTelefone, SetaDireita } from '@ds/Icones.jsx';
import { TELAS } from '@ds/navegacao.js';
import { lerPreferencias } from '@ds/preferencias.js';
import { buscarVinculo, sair, usarCodigoDoCuidador } from '@ds/sessao.js';

/* Tela Vincular: idoso e cuidador se ligam por um código antes de usar o resto do AcessaMob.
   - cuidador: os dados básicos dele e o código fixo, para passar aos idosos; libera quando um idoso usar;
   - idoso: digita o código do cuidador; libera na hora. */

const CONFERIR_A_CADA = 15000;
const NOMES_DIAS = { seg: 'Seg', ter: 'Ter', qua: 'Qua', qui: 'Qui', sex: 'Sex', sab: 'Sáb', dom: 'Dom' };
const ORDEM_DIAS = Object.keys(NOMES_DIAS);

/* ABCD-EFGH enquanto digita */
function formatarCodigo(valor) {
  const limpo = valor.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  return limpo.length > 4 ? limpo.slice(0, 4) + '-' + limpo.slice(4) : limpo;
}

const primeiroNome = (nome = '') => nome.trim().split(/\s+/)[0];

/* "Seg, Qua e Sex" */
function listar(itens) {
  if (itens.length < 2) return itens.join('');
  return itens.slice(0, -1).join(', ') + ' e ' + itens[itens.length - 1];
}

function Pessoas({ titulo, nomes }) {
  if (!nomes.length) return null;
  return (
    <div className="vc-pessoas">
      <h2>{titulo}</h2>
      <ul>
        {nomes.map((n) => (
          <li key={n.id}>
            <span className="vc-inicial" aria-hidden="true">{n.nome[0]}</span>
            <span>{n.nome}</span>
            <IconeCheck />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- cuidador: dados básicos + código ---------- */

function DadosDoCuidador({ dados }) {
  const dias = ORDEM_DIAS.filter((d) => dados.dias.includes(d)).map((d) => NOMES_DIAS[d]);
  const linhas = [
    ['Experiência', dados.experiencia],
    ['Serviços', listar(dados.servicos)],
    ['Atende', dias.length ? `${listar(dias)}, das ${dados.inicio} às ${dados.fim}` : ''],
    ['Celular', dados.telefone],
  ].filter(([, valor]) => valor);
  return (
    <section className="vc-dados" aria-labelledby="vc-dados-titulo">
      <h2 id="vc-dados-titulo">Seus dados</h2>
      <dl>
        {linhas.map(([rotulo, valor]) => (
          <div key={rotulo}>
            <dt>{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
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
      <h1 id="titulo-passo" ref={tituloRef} tabIndex={-1}>Olá, {primeiroNome(dados.dados?.nome)}</h1>
      <p className="bv-sub">
        {dados.vinculado
          ? 'Passe o seu código para cada novo idoso que você atender.'
          : 'Para começar, passe o seu código ao idoso que você atende. Ele digita o código na conta dele e as outras telas abrem para você.'}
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
          <Pessoas titulo="Idosos que usaram o seu código" nomes={dados.idosos} />
          <a className="btn btn-primario btn-bloco" href={TELAS.escolher}>Escolher quem cuidar agora<SetaDireita /></a>
        </>
      ) : (
        <div className="vc-espera" role="status">
          <span className="girando" aria-hidden="true" />
          <p>Esperando um idoso usar o código. Esta tela atualiza sozinha.</p>
          <button type="button" className="btn btn-texto" onClick={conferir} disabled={conferindo}>
            {conferindo ? 'Conferindo…' : 'Conferir agora'}
          </button>
        </div>
      )}

      {dados.dados && <DadosDoCuidador dados={dados.dados} />}
    </>
  );
}

/* ---------- idoso: digitar o código do cuidador ---------- */

function Idoso({ dados, setDados, tituloRef }) {
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [novo, setNovo] = useState('');
  const nome = primeiroNome(lerPreferencias().nome);

  async function enviar(e) {
    e.preventDefault();
    if (codigo.replace('-', '').length !== 8) {
      setErro('O código tem 8 letras e números. Confira e digite de novo.');
      document.getElementById('vc-codigo')?.focus();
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
        <p className="bv-sub">Agora {primeiroNome(novo)} acompanha os seus cuidados com você.</p>
        <a className="btn btn-primario btn-bloco vc-grande" href={TELAS.inicio}>Começar a usar<SetaDireita /></a>
        <button type="button" className="btn btn-texto" onClick={() => setNovo('')}>Ligar mais um cuidador</button>
      </div>
    );
  }

  return (
    <>
      <h1 id="titulo-passo" ref={tituloRef} tabIndex={-1}>
        {dados.vinculado ? 'Seus cuidadores' : `Olá${nome ? ', ' + nome : ''}! Falta só um passo`}
      </h1>
      <p className="bv-sub">
        {dados.vinculado
          ? 'Estas pessoas acompanham os seus cuidados. Para ligar mais alguém, digite o código dela.'
          : 'Ligue a sua conta à do seu cuidador. Assim ele acompanha os seus remédios e a sua agenda.'}
      </p>

      <Pessoas titulo="Ligados a você" nomes={dados.cuidadores} />
      {dados.vinculado && <a className="btn btn-primario btn-bloco" href={TELAS.inicio}>Ir para o Início<SetaDireita /></a>}

      {!dados.vinculado && (
        <ol className="vc-passos">
          <li>
            <span className="vc-passo-icone" aria-hidden="true"><IconeTelefone /></span>
            <span>Peça ao seu cuidador o código dele. Ele aparece na conta do cuidador, em <strong>Meu código</strong>.</span>
          </li>
          <li>
            <span className="vc-passo-icone" aria-hidden="true"><IconeCheck /></span>
            <span>Digite o código aqui embaixo e toque em <strong>Ligar ao meu cuidador</strong>.</span>
          </li>
        </ol>
      )}

      <form className="vc-form" onSubmit={enviar} noValidate>
        <label htmlFor="vc-codigo">Código do cuidador</label>
        <input id="vc-codigo" className="vc-entrada" type="text" autoComplete="off" autoCapitalize="characters" spellCheck="false"
          maxLength="9" placeholder="ABCD-EFGH" value={codigo} aria-invalid={erro ? 'true' : undefined}
          aria-describedby={erro ? 'vc-erro' : 'vc-dica'}
          onChange={(e) => { setCodigo(formatarCodigo(e.target.value)); setErro(''); }} />
        {erro
          ? <p className="campo-erro vc-erro" id="vc-erro" role="alert">{erro}</p>
          : <p className="bv-dica" id="vc-dica">São 8 letras e números. Não precisa digitar o traço.</p>}
        <button type="submit" className={'btn btn-bloco vc-grande' + (dados.vinculado ? '' : ' btn-primario')} disabled={enviando}>
          {enviando ? 'Ligando…' : dados.vinculado ? 'Ligar mais um cuidador' : 'Ligar ao meu cuidador'}
        </button>
      </form>

      {!dados.vinculado && (
        <p className="vc-ajuda"><IconeAjuda />Ainda não tem um cuidador no AcessaMob? Peça a ele que crie a conta de cuidador.</p>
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
