import { useState } from 'react';
import { IconeCheck, IconeLapis } from '@ds/Icones.jsx';
import { atrasada, dinheiro, formatarPrazo, grupoDoPrazo, nomeCurto } from '../utils/tarefas.js';
import { SetaBaixo } from './Icones.jsx';
import { ILUSTRACOES } from '@ds/ilustracoes.js';

/* Tarefas abertas agrupadas pelo prazo (o que é mais urgente primeiro) e as concluídas recolhidas no fim.
   Cada linha: concluir com um toque, título, e prazo / responsável / categoria numa linha só. */

const GRUPOS = [
  { id: 'atrasadas', titulo: 'Atrasadas' },
  { id: 'hoje', titulo: 'Hoje' },
  { id: 'amanha', titulo: 'Amanhã' },
  { id: 'depois', titulo: 'Próximos dias' },
];

function Tarefa({ t, membro, podeMudar, podeEditar, aberta, aoAbrir, aoMudarStatus, aoEditar }) {
  const feita = t.status === 'concluido';
  const total = t.itensCompra.reduce((s, i) => s + i.preco, 0);
  const atraso = atrasada(t);

  return (
    <li className={'tarefa' + (feita ? ' tarefa--feita' : '') + (atraso ? ' tarefa--atrasada' : '')}>
      {podeMudar && (
        <button type="button" className="tarefa-check" aria-label={(feita ? 'Reabrir: ' : 'Concluir: ') + t.titulo}
          aria-pressed={feita} onClick={() => aoMudarStatus(t, feita ? 'a_fazer' : 'concluido')}>
          <IconeCheck />
        </button>
      )}

      <div className="tarefa-principal">
        <button type="button" className="tarefa-corpo" aria-expanded={aberta} onClick={aoAbrir}>
          <span className="tarefa-titulo">
            <strong>{t.titulo}</strong>
            {t.status === 'em_andamento' && <span className="tarefa-selo">Em andamento</span>}
          </span>
          <span className="tarefa-meta">
            <span className={atraso ? 'meta-atraso' : ''}>{atraso ? 'Atrasada, ' : ''}{formatarPrazo(t.prazo)}</span>
            <span>{nomeCurto(membro)}</span>
            <span>{t.categoria}</span>
          </span>
          <span className={'seta' + (aberta ? ' girada' : '')} aria-hidden="true"><SetaBaixo /></span>
        </button>

        {aberta && (
          <div className="tarefa-detalhe">
            <dl>
              {t.observacoes && <div><dt>Observações</dt><dd>{t.observacoes}</dd></div>}
              {t.itensCompra.length > 0 && (
                <div>
                  <dt>Itens</dt>
                  <dd>{t.itensCompra.map((i) => i.nome + (i.comprado ? ' (comprado)' : '')).join(', ')}. Total {dinheiro(total)}</dd>
                </div>
              )}
              <div>
                <dt>Lembrete</dt>
                <dd>
                  {t.lembretes.avisarResponsavel ? 'Avisa o responsável 1 hora antes' : 'Sem aviso ao responsável'}
                  {t.lembretes.avisarRedeSeAtrasar ? ', e a rede se atrasar' : ''}
                </dd>
              </div>
              {t.concluidoEm && <div><dt>Concluída em</dt><dd>{formatarPrazo(t.concluidoEm)}</dd></div>}
            </dl>
            {(podeEditar || (podeMudar && !feita)) && (
              <div className="acoes">
                {podeEditar && (
                  <button type="button" className="btn" onClick={() => aoEditar(t)}><IconeLapis />Editar</button>
                )}
                {podeMudar && !feita && (
                  <>
                    {t.status === 'a_fazer'
                      ? <button type="button" className="btn" onClick={() => aoMudarStatus(t, 'em_andamento')}>Começar</button>
                      : <button type="button" className="btn" onClick={() => aoMudarStatus(t, 'a_fazer')}>Ainda não comecei</button>}
                    <button type="button" className="btn btn-primario" onClick={() => aoMudarStatus(t, 'concluido')}>
                      <IconeCheck />Concluir
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export default function ListaTarefas({ tarefas, membros, carregando, podeMudar, podeEditar, podeCriar, somenteVer, aoMudarStatus, aoEditar }) {
  const [aberta, setAberta] = useState(null);
  const membro = (id) => membros.find((m) => m.id === id);
  const abertas = tarefas.filter((t) => t.status !== 'concluido').sort((a, b) => a.prazo.localeCompare(b.prazo));
  const feitas = tarefas.filter((t) => t.status === 'concluido')
    .sort((a, b) => (b.concluidoEm || b.prazo).localeCompare(a.concluidoEm || a.prazo));

  const linha = (t) => (
    <Tarefa key={t.id} t={t} membro={membro(t.responsavelId)} podeMudar={podeMudar} podeEditar={podeEditar} aberta={aberta === t.id}
      aoAbrir={() => setAberta(aberta === t.id ? null : t.id)} aoMudarStatus={aoMudarStatus} aoEditar={aoEditar} />
  );

  if (carregando) return <div className="esqueleto tarefas-esqueleto" aria-hidden="true" />;

  return (
    <section className="lista-tarefas" aria-labelledby="tarefas-titulo">
      <h2 id="tarefas-titulo" className="somente-leitor">Tarefas</h2>

      {abertas.length === 0 && (
        <div className="tarefas-vazio">
          <img className="estado-imagem" src={ILUSTRACOES.tarefas} alt="" width="560" height="560" />
          <strong>Nenhuma tarefa em aberto.</strong>
          <p>{podeCriar ? 'Crie uma tarefa e escolha quem da rede vai cuidar dela.'
            : somenteVer ? 'Quando a família ou um cuidador marcar algo para fazer por você, aparece aqui.'
              : 'Quando alguém passar uma tarefa para você, ela aparece aqui.'}</p>
        </div>
      )}

      {GRUPOS.map((g) => {
        const doGrupo = abertas.filter((t) => grupoDoPrazo(t) === g.id);
        if (!doGrupo.length) return null;
        return (
          <div key={g.id} className={'tarefas-grupo tarefas-grupo--' + g.id}>
            <h3>{g.titulo} <span>{doGrupo.length}</span></h3>
            <ul className="tarefas">{doGrupo.map(linha)}</ul>
          </div>
        );
      })}

      {feitas.length > 0 && (
        <details className="tarefas-grupo tarefas-feitas">
          <summary><h3>Concluídas <span>{feitas.length}</span></h3><SetaBaixo /></summary>
          <ul className="tarefas">{feitas.map(linha)}</ul>
        </details>
      )}
    </section>
  );
}
