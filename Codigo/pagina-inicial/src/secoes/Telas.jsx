import { useState } from 'react';
import { DEMONSTRACAO } from '../conteudo.js';

/* as telas de verdade, com dados de exemplo: escolher um nome mostra a tela no aparelho */
export default function Telas() {
  const [atual, setAtual] = useState(DEMONSTRACAO[0].id);
  const tela = DEMONSTRACAO.find((d) => d.id === atual);

  return (
    <section id="telas" className="telas" aria-labelledby="titulo-telas">
      <div className="largura telas-grade">
        <div className="telas-texto">
          <h2 id="titulo-telas">Veja por dentro</h2>
          <p>São as telas do sistema, com dados de exemplo.</p>
          <div className="telas-lista" role="tablist" aria-label="Telas do AcessaMob" aria-orientation="vertical">
            {DEMONSTRACAO.map((d) => (
              <button key={d.id} type="button" role="tab" id={'tela-' + d.id} aria-selected={d.id === atual} aria-controls="painel-tela"
                onClick={() => setAtual(d.id)}>
                <strong>{d.titulo}</strong>
                <span>{d.texto}</span>
              </button>
            ))}
          </div>
        </div>
        <div id="painel-tela" role="tabpanel" aria-labelledby={'tela-' + atual} className="telas-palco">
          <div className="telas-aparelho">
            <img key={atual} src={tela.tela} width="585" height="1260" loading="lazy" alt={'Tela ' + tela.titulo + ' do AcessaMob, com dados de exemplo'} />
          </div>
        </div>
      </div>
    </section>
  );
}
