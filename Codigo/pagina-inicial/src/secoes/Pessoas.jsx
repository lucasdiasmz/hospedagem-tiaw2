import { PESSOAS } from '../conteudo.js';

export default function Pessoas() {
  return (
    <section id="pessoas" className="pessoas" aria-labelledby="titulo-pessoas">
      <div className="largura">
        <h2 id="titulo-pessoas">Cada um vê o que precisa</h2>
        <dl>
          {PESSOAS.map(({ id, titulo, texto }) => (
            <div key={id}>
              <dt>{titulo}</dt>
              <dd>{texto}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
