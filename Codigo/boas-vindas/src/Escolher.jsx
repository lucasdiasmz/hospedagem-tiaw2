import { useEffect, useRef, useState } from 'react';
import Acessibilidade from '@ds/Acessibilidade.jsx';
import { TELAS } from '@ds/navegacao.js';
import { buscarIdosos, guardarIdosoEscolhido, sair } from '@ds/sessao.js';
import logo from '@ds/assets/logo-acessamob.png';

/* Escolha de quem o cuidador vai cuidar agora, logo depois de entrar.
   Cada pessoa é um retrato grande; ao tocar, ela vira a pessoa escolhida em todas as telas. */

function idade(nascimento) {
  if (!nascimento) return '';
  const hoje = new Date();
  const [a, m, d] = nascimento.split('-').map(Number);
  let anos = hoje.getFullYear() - a;
  if (hoje.getMonth() + 1 < m || (hoje.getMonth() + 1 === m && hoje.getDate() < d)) anos -= 1;
  return anos > 0 ? anos + ' anos' : '';
}

const chamar = (idoso) => idoso.apelido || idoso.nome.split(' ')[0];

export default function Escolher() {
  const [idosos, setIdosos] = useState(null);
  const [erro, setErro] = useState('');
  const tituloRef = useRef(null);

  async function carregar() {
    setErro('');
    try {
      const lista = await buscarIdosos();
      /* ninguém ligado ainda: volta para o código */
      if (!lista.length) window.location.replace(TELAS.vincular);
      else setIdosos(lista);
    } catch (falha) {
      setErro(falha.message);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  useEffect(() => {
    if (idosos) tituloRef.current?.focus();
  }, [idosos]);

  function escolher(idoso) {
    guardarIdosoEscolhido(idoso.id);
    window.location.assign(TELAS.inicio);
  }

  function encerrar() {
    sair().catch((e) => window.alert('Não foi possível sair. ' + e.message));
  }

  return (
    <div className="escolha">
      <header className="escolha-topo">
        <a className="bv-logo" href={TELAS.site}>
          <img src={logo} alt="" width="44" height="44" />
          <span className="bv-nome">AcessaMob</span>
        </a>
        <div className="bv-acess"><Acessibilidade compacta /></div>
      </header>

      <main className="escolha-palco">
        {erro && (
          <div className="estado" role="alert">
            <p className="erro-form">{erro}</p>
            <button type="button" className="btn btn-primario" onClick={carregar}>Tentar de novo</button>
          </div>
        )}

        {!erro && !idosos && (
          <div className="estado estado--carregando" role="status">
            <span className="girando" aria-hidden="true" />
            <p>Carregando…</p>
          </div>
        )}

        {idosos && (
          <>
            <header>
              <h1 ref={tituloRef} tabIndex={-1}>Quem você vai cuidar agora?</h1>
              <p>Dá para trocar depois, no Início.</p>
            </header>

            <ul className="escolha-lista">
              {idosos.map((idoso) => (
                <li key={idoso.id}>
                  <button type="button" className="escolha-pessoa" onClick={() => escolher(idoso)}>
                    <span className="escolha-retrato" aria-hidden="true">{idoso.nome[0]}</span>
                    <span className="escolha-nome">{chamar(idoso)}</span>
                    <span className="escolha-detalhe">{idade(idoso.dataNascimento)}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="escolha-rodape">
              <a className="btn" href={TELAS.vincular}>Acompanhar outro idoso</a>
              <button type="button" className="btn btn-texto" onClick={encerrar}>Sair da conta</button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
