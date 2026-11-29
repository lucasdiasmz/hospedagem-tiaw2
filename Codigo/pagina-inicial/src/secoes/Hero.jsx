import { usePreferencias } from '@ds/preferencias.js';
import foto from '@ds/assets/ilustracoes/familia.webp';
import { LINKS } from '../conteudo.js';
import DiaDeCuidado from './DiaDeCuidado.jsx';
import { BotaoSeta } from './pecas.jsx';

export default function Hero() {
  const [prefs] = usePreferencias();
  return (
    <section id="topo" className="hero" aria-labelledby="titulo-hero">
      <div className="largura hero-grade">
        <div className="hero-texto">
          <h1 id="titulo-hero">Mais cuidado, todos os dias</h1>
          <p className="hero-sub">
            Quem deu o remédio? Já foi à consulta? Quem busca a farmácia? No AcessaMob a família e os cuidadores
            veem a mesma rotina, e ninguém precisa ligar para perguntar.
          </p>
          <div className="acoes">
            {prefs.perfil
              ? <BotaoSeta href={LINKS.inicio}>Abrir meu Início</BotaoSeta>
              : <BotaoSeta href={LINKS.criar}>Criar conta</BotaoSeta>}
            <a className="btn" href="#telas">Ver por dentro</a>
          </div>
        </div>
        <img className="hero-foto" src={foto} width="1200" height="812" fetchPriority="high"
          alt="Duas mulheres no sofá de casa, rindo enquanto olham um tablet" />
      </div>
      <div className="largura">
        <DiaDeCuidado />
      </div>
    </section>
  );
}
