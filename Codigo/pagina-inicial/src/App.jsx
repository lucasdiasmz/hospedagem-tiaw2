import Chamada from './secoes/Chamada.jsx';
import Hero from './secoes/Hero.jsx';
import Pessoas from './secoes/Pessoas.jsx';
import Rodape from './secoes/Rodape.jsx';
import Sobre from './secoes/Sobre.jsx';
import Telas from './secoes/Telas.jsx';
import Topo from './secoes/Topo.jsx';

/* Página inicial pública. Quem já entrou neste aparelho vê o atalho para o Início. */
export default function App() {
  return (
    <>
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <Topo />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <Telas />
        <Pessoas />
        <Sobre />
        <Chamada />
      </main>
      <Rodape />
    </>
  );
}
