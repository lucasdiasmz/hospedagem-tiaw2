import { ILUSTRACOES } from '@ds/ilustracoes.js';
import { IconeEscudo, IconeLapis, IconePerfis, IconeSos, IconeTelefone } from '@ds/Icones.jsx';
import { TELAS } from '@ds/navegacao.js';
import Retrato from '@ds/Retrato.jsx';

/* um atalho em linha: ícone, o que faz e um detalhe curto */
function Atalho({ Icone, titulo, detalhe, classe = '', href, aoClicar }) {
  const dentro = (
    <>
      <span className="apoio-icone" aria-hidden="true"><Icone /></span>
      <span className="apoio-texto">
        <strong>{titulo}</strong>
        {detalhe && <small>{detalhe}</small>}
      </span>
    </>
  );
  return href
    ? <a className={'apoio-atalho ' + classe} href={href}>{dentro}</a>
    : <button type="button" className={'apoio-atalho ' + classe} onClick={aoClicar}>{dentro}</button>;
}

/* coluna de apoio: pedir ajuda, ligar para o contato principal, anotar e a rede de apoio */

/* "Você, Carla, Maria e mais 2." */
function resumoRede(rede, euId, idosoLogado) {
  const outros = rede.filter((m) => m.id !== euId).map((m) => m.nome.split(' ')[0]);
  if (!outros.length) {
    return idosoLogado
      ? 'Ninguém vinculado ainda. Passe o seu código para a família ou o cuidador.'
      : 'Só você por enquanto. Convide a família e quem ajuda no dia a dia.';
  }
  if (outros.length === 1) return `Você e ${outros[0]}.`;
  if (outros.length === 2) return `Você, ${outros[0]} e ${outros[1]}.`;
  return `Você, ${outros[0]}, ${outros[1]} e mais ${outros.length - 2}.`;
}

export default function Apoio({ contato, simples, idoso, rede = [], euId, idosoLogado = false, aoAbrirAjuda, aoAbrirNota, aoConvidar, aoVerRede }) {
  const nome = idoso?.nome?.split(' ')[0];
  /* o idoso sem ninguém na rede vê o próprio código, para passar adiante */
  const sozinho = !rede.some((m) => m.id !== euId);

  return (
    <aside className={'apoio' + (simples ? ' apoio--simples' : '')} aria-label="Ajuda e atalhos">
      <div className="apoio-grupo">
        {aoAbrirAjuda && (
          <Atalho Icone={IconeSos} classe="apoio-atalho--ajuda" titulo="Chamar ajuda"
            detalhe={nome && !simples ? 'Avisa a rede de ' + nome : 'Avisa a sua rede de apoio'} aoClicar={aoAbrirAjuda} />
        )}
        {contato && (
          <Atalho Icone={IconeTelefone} titulo={'Ligar para ' + contato.nome.split(' ')[0]}
            detalhe={contato.parentesco || contato.telefone} href={'tel:' + contato.telefone.replace(/\D/g, '')} />
        )}
        {aoAbrirNota && <Atalho Icone={IconeLapis} titulo="Nova anotação" detalhe="Pressão, refeição, sintomas" aoClicar={aoAbrirNota} />}
      </div>

      <section className="apoio-rede" aria-labelledby="rede-titulo">
        <h2 id="rede-titulo">Rede de apoio</h2>
        <p>{resumoRede(rede, euId, idosoLogado)}</p>
        {rede.length > 0 && (
          <ul className="apoio-membros">
            {rede.slice(0, 6).map((m) => (
              <li key={m.id}>
                <Retrato className={'rede-avatar rede-avatar--' + m.tipo} nome={m.nome} foto={m.foto} />
                <span className="apoio-membro-texto">
                  <strong>{m.id === euId ? 'Você' : m.nome}</strong>
                  <small>{m.papel}</small>
                </span>
                {m.id !== euId && m.telefone && (
                  <a className="apoio-ligar" href={'tel:' + m.telefone.replace(/\D/g, '')} aria-label={'Ligar para ' + m.nome}>
                    <IconeTelefone />
                  </a>
                )}
              </li>
            ))}
            {rede.length > 6 && <li className="apoio-mais">e mais {rede.length - 6} na rede</li>}
          </ul>
        )}
        <img className="apoio-rede-foto" src={ILUSTRACOES.familia} alt="" width="1200" height="812" loading="lazy" />
        <div className="apoio-rede-botoes">
          {idosoLogado && sozinho
            ? <a className="btn btn-suave" href={TELAS.vincular}><IconeEscudo />Mostrar meu código</a>
            : <button type="button" className="btn btn-suave" onClick={aoVerRede}>Ver rede</button>}
          {aoConvidar && <button type="button" className="btn btn-suave" onClick={aoConvidar}><IconePerfis />Convidar</button>}
        </div>
      </section>
    </aside>
  );
}
