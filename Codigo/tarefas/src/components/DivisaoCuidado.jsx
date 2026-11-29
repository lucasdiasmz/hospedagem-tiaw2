import { iniciais, nomeCurto } from '../utils/tarefas.js';
import { IconePerfis } from './Icones.jsx';

/* quem está com cada tarefa: as abertas de cada pessoa (a barra) e quantas ela já concluiu */
export default function DivisaoCuidado({ membros, tarefas }) {
  const abertasTotal = tarefas.filter((t) => t.status !== 'concluido').length;
  const pessoas = membros.map((m) => {
    const minhas = tarefas.filter((t) => t.responsavelId === m.id);
    return {
      ...m,
      abertas: minhas.filter((t) => t.status !== 'concluido').length,
      feitas: minhas.filter((t) => t.status === 'concluido').length,
    };
  }).sort((a, b) => b.abertas - a.abertas || b.feitas - a.feitas);

  const texto = (p) => {
    const abertas = p.abertas === 1 ? '1 aberta' : p.abertas + ' abertas';
    const feitas = p.feitas === 1 ? '1 concluída' : p.feitas + ' concluídas';
    return abertas + ', ' + feitas;
  };

  return (
    <section className="card divisao" aria-labelledby="divisao-titulo">
      <h2 id="divisao-titulo"><IconePerfis />Quem está com cada tarefa</h2>
      <ul className="membros">
        {pessoas.map((p) => (
          <li key={p.id}>
            <span className="avatar-membro" aria-hidden="true">{iniciais(p.nome)}</span>
            <span className="membro-texto">
              <span className="membro-linha">
                <strong>{nomeCurto(p)}</strong>
                <small>{texto(p)}</small>
              </span>
              <span className="barra" aria-hidden="true">
                <span style={{ width: (abertasTotal ? Math.round((p.abertas / abertasTotal) * 100) : 0) + '%' }}></span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
