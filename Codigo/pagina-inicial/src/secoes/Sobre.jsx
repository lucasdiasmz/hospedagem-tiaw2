import foto from '@ds/assets/hero-cuidador.webp';
import { LINKS } from '../conteudo.js';
import { BotaoSeta } from './pecas.jsx';

export default function Sobre() {
  return (
    <section id="sobre" className="sobre" aria-labelledby="titulo-sobre">
      <div className="largura">
        <div className="sobre-caixa">
          <div className="sobre-texto">
            <h2 id="titulo-sobre">Cuidar costuma sobrar para uma pessoa só</h2>
            <p>
              O AcessaMob nasceu para dividir esse peso: remédios, consultas e tarefas entre a família e os cuidadores, com o dia
              registrado. Os dados de saúde ficam só com quem foi convidado para a rede.
            </p>
            <p>
              Faltou gente? Procure cuidadores por bairro, serviço e dia, veja o valor e o que outras famílias escreveram, e combine
              direto pelo WhatsApp.
            </p>
            <BotaoSeta href={LINKS.cuidador} className="">Sou cuidador(a)</BotaoSeta>
          </div>
          <img src={foto} width="960" height="1118" loading="lazy" alt="Cuidador sorrindo, de uniforme verde-claro, com as mãos no estetoscópio" />
        </div>
      </div>
    </section>
  );
}
