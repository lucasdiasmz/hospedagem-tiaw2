import { useEffect, useState } from 'react';
import { IconeFechar, IconePerfis } from '@ds/Icones.jsx';
import { TELAS, urlApi } from '@ds/navegacao.js';
import { pedir } from '@ds/sessao.js';

/* Aviso pequeno no canto da tela, só para o idoso: enquanto faltar algum dado pessoal no Perfil
   (telefone, endereço, contato de emergência, sexo ou tipo sanguíneo), lembra de completar.
   "Agora não" esconde até a próxima vez que ele entrar. */
const CHAVE = 'acessamob_aviso_dados';

function oQueFalta(perfil) {
  const falta = [];
  if (!perfil.telefone) falta.push('telefone');
  if (!perfil.endereco) falta.push('endereço');
  if (!(perfil.contatos || []).length) falta.push('contato de emergência');
  if (!perfil.sexo) falta.push('sexo');
  if (!perfil.tipoSanguineo) falta.push('tipo sanguíneo');
  return falta;
}

/* "telefone e endereço" ou "telefone, endereço e mais 2 itens" */
function listar(itens) {
  if (itens.length <= 2) return itens.join(' e ');
  const resto = itens.length - 2;
  return itens.slice(0, 2).join(', ') + ' e mais ' + resto + (resto === 1 ? ' item' : ' itens');
}

export default function AvisoDados() {
  const [falta, setFalta] = useState([]);
  const [escondido, setEscondido] = useState(() => {
    try {
      return sessionStorage.getItem(CHAVE) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (escondido) return;
    pedir(urlApi('perfil') + '/api/idosos')
      .then((r) => (r.ok ? r.json() : []))
      .then((lista) => setFalta(lista[0] ? oQueFalta(lista[0]) : []))
      .catch(() => setFalta([]));
  }, [escondido]);

  function esconder() {
    setEscondido(true);
    try {
      sessionStorage.setItem(CHAVE, '1');
    } catch {
      /* sem armazenamento: some só nesta página */
    }
  }

  if (escondido || !falta.length) return null;

  return (
    <aside className="aviso-dados" role="status" aria-labelledby="aviso-dados-titulo">
      <span className="aviso-dados-icone" aria-hidden="true"><IconePerfis /></span>
      <div className="aviso-dados-texto">
        <strong id="aviso-dados-titulo">Complete os seus dados pessoais</strong>
        <p>Falta {listar(falta)}. Leva 1 minuto.</p>
        <a className="btn btn-primario" href={TELAS.perfis + '?aba=dados'}>Completar agora</a>
      </div>
      <button type="button" className="btn-icone aviso-dados-fechar" aria-label="Agora não" onClick={esconder}>
        <IconeFechar />
      </button>
    </aside>
  );
}
