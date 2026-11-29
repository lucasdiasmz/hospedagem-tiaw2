import { useEffect, useState } from 'react';
import { IconeCheck } from '@ds/Icones.jsx';
import { DIA } from '../conteudo.js';

function horaAgora() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

/* o dia de exemplo na hora de agora: o que já passou está feito, o seguinte é o próximo */
export default function DiaDeCuidado() {
  const [agora, setAgora] = useState(horaAgora);
  useEffect(() => {
    const t = setInterval(() => setAgora(horaAgora()), 30000);
    return () => clearInterval(t);
  }, []);

  const proximo = DIA.find((d) => d.hora > agora)?.hora;

  return (
    <div className="dia-exemplo">
      <p className="dia-exemplo-titulo"><strong>Hoje com o Seu Antônio</strong> <span>dia de exemplo, agora são {agora}</span></p>
      <ol>
        {DIA.map(({ hora, cuidado, quem }) => {
          const feito = hora <= agora;
          return (
            <li key={hora} className={feito ? 'feito' : hora === proximo ? 'proximo' : ''}>
              <span className="dia-exemplo-marca" aria-hidden="true">{feito && <IconeCheck />}</span>
              <time>{hora}</time>
              <strong>{cuidado}</strong>
              <span>{feito ? 'Feito por ' + quem : hora === proximo ? 'A seguir, com ' + quem : 'Com ' + quem}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
