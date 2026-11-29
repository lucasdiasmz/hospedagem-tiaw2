import { useCallback, useEffect, useState } from 'react';
import Shell from '@ds/Shell.jsx';
import Toast from '@ds/Toast.jsx';
import { AvisoEspera, Estado, PaginaTopo } from '@ds/Componentes.jsx';
import { IconeMais } from '@ds/Icones.jsx';
import { TELAS } from '@ds/navegacao.js';
import { ILUSTRACOES } from '@ds/ilustracoes.js';
import DivisaoCuidado from './components/DivisaoCuidado.jsx';
import FormTarefa from './components/FormTarefa.jsx';
import ListaCompras from './components/ListaCompras.jsx';
import ListaTarefas from './components/ListaTarefas.jsx';
import { criarTarefa, editarTarefa, listarIdosos, listarTarefas, marcarComprados, mudarStatus } from './services/api.js';
import { NOME_STATUS, atrasada } from './utils/tarefas.js';
import { usePermissoes } from '@ds/permissoes.js';
import { guardarIdosoEscolhido, lerIdosoEscolhido } from '@ds/sessao.js';

/* Tarefas da rede: um resumo, a lista agrupada pelo prazo e, ao lado (embaixo no celular),
   a lista de compras e quem está com cada tarefa. */

export default function App() {
  const [tarefas, setTarefas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroApi, setErroApi] = useState('');
  const [idosos, setIdosos] = useState([]);
  const [idosoId, setIdosoId] = useState(null);
  const [criando, setCriando] = useState(false);
  /* a tarefa aberta no formulário de edição */
  const [editando, setEditando] = useState(null);
  const [aviso, setAviso] = useState(null);

  const idoso = idosos.find((i) => i.id === idosoId);
  const membros = idoso?.membros || [];
  /* toda a rede do idoso vê as mesmas tarefas; familiar e cuidador criam, editam e concluem;
     o idoso só acompanha (a API recusa qualquer mudança vinda dele) */
  const { pode, perfil } = usePermissoes();
  const somenteVer = perfil === 'idoso';
  const podeCriar = pode('tarefas.criar') && Boolean(idoso);
  const podeEditar = pode('tarefas.editar');
  const doIdoso = tarefas.filter((t) => t.idosoId === idosoId);
  const pendentes = doIdoso.filter((t) => t.status !== 'concluido').length;
  const atrasadas = doIdoso.filter(atrasada).length;
  const concluidas = doIdoso.length - pendentes;
  const podeMudar = pode('tarefas.mudarStatus');

  useEffect(() => {
    Promise.all([listarIdosos(), listarTarefas()])
      .then(([rede, lista]) => {
        setIdosos(rede.idosos);
        /* a mesma pessoa escolhida nas outras telas (ou a primeira) */
        setIdosoId((rede.idosos.find((i) => i.id === lerIdosoEscolhido()) || rede.idosos[0])?.id || null);
        setTarefas(lista);
        setErroApi('');
      })
      .catch((e) => setErroApi(e.message))
      .finally(() => setCarregando(false));
  }, []);

  function avisar(msg, tipo) {
    setAviso({ msg, tipo, id: Date.now() });
  }

  function trocar(atualizada) {
    setTarefas((lista) => lista.map((t) => (t.id === atualizada.id ? atualizada : t)));
  }

  /* devolve true quando salvou, para o formulário saber se pode fechar */
  async function cadastrar(tarefa) {
    try {
      const criada = await criarTarefa(tarefa);
      setTarefas((lista) => [...lista, criada]);
      avisar('Tarefa criada: ' + criada.titulo);
      return true;
    } catch (e) {
      avisar('Não foi possível salvar: ' + e.message, 'erro');
      return false;
    }
  }

  async function salvarEdicao(dados) {
    try {
      const salva = await editarTarefa(editando.id, dados);
      trocar(salva);
      avisar('Tarefa atualizada: ' + salva.titulo);
      return true;
    } catch (e) {
      avisar('Não foi possível salvar: ' + e.message, 'erro');
      return false;
    }
  }

  async function alterarStatus(tarefa, status) {
    try {
      trocar(await mudarStatus(tarefa.id, status));
      avisar('“' + tarefa.titulo + '”: ' + NOME_STATUS[status]);
    } catch (e) {
      avisar('Não foi possível salvar: ' + e.message, 'erro');
    }
  }

  /* porTarefa: { "trd-2": [0, 2] } */
  async function comprar(porTarefa) {
    try {
      const atualizadas = await Promise.all(
        Object.entries(porTarefa).map(([id, indices]) => marcarComprados(id, indices)),
      );
      atualizadas.forEach(trocar);
      const concluidas = atualizadas.filter((t) => t.status === 'concluido').length;
      avisar(concluidas ? 'Itens comprados. Compra concluída!' : 'Itens marcados como comprados.');
      return true;
    } catch (e) {
      avisar('Não foi possível salvar: ' + e.message, 'erro');
      return false;
    }
  }

  const fecharForm = useCallback(() => { setCriando(false); setEditando(null); }, []);

  return (
    <Shell tela="tarefas">
      <PaginaTopo
        ilustracao={ILUSTRACOES.tarefas}
        titulo="Tarefas"
        subtitulo={somenteVer
          ? 'O que a sua família e os cuidadores estão fazendo por você.'
          : idoso
            ? 'Os cuidados de ' + idoso.apelido + ' divididos entre a família e os cuidadores.'
            : 'Divida os cuidados entre a família e os cuidadores.'}
      >
        {podeCriar && (
          <button type="button" className="btn btn-primario botao-nova" onClick={() => setCriando(true)}>
            <IconeMais />
            Nova tarefa
          </button>
        )}
      </PaginaTopo>

      {idosos.length > 1 && (
        <div className="pilulas seletor-idoso" role="radiogroup" aria-label="Tarefas de">
          {idosos.map((i) => (
            <button key={i.id} type="button" role="radio" className="pilula" aria-checked={i.id === idosoId}
              onClick={() => { guardarIdosoEscolhido(i.id); setIdosoId(i.id); }}>
              {i.nome}
            </button>
          ))}
        </div>
      )}

      <AvisoEspera ativo={carregando} />
      {erroApi && (
        <Estado tipo="erro" titulo="Não foi possível carregar"
          acao={<button type="button" className="btn" onClick={() => window.location.reload()}>Tentar de novo</button>}>
          <p>{erroApi}</p>
        </Estado>
      )}

      {!carregando && !erroApi && !idoso && (
        <Estado titulo="Nenhuma pessoa vinculada ainda"
          acao={<a className="btn btn-primario" href={TELAS.inicio}>Ir para o Início</a>}>
          <p>Cadastre a pessoa ou use um código de convite no Início.</p>
        </Estado>
      )}

      {(carregando || idoso) && (
        <>
          {!carregando && (
            <dl className="resumo-tarefas" aria-label="Resumo">
              <div><dt>Em aberto</dt><dd>{pendentes}</dd></div>
              <div className={atrasadas ? 'resumo-alerta' : ''}><dt>Atrasadas</dt><dd>{atrasadas}</dd></div>
              <div><dt>Concluídas</dt><dd>{concluidas}</dd></div>
            </dl>
          )}
          <div className="tarefas-colunas">
            <ListaTarefas
              tarefas={doIdoso}
              membros={membros}
              carregando={carregando}
              podeMudar={podeMudar}
              podeEditar={podeEditar}
              podeCriar={podeCriar}
              somenteVer={somenteVer}
              aoMudarStatus={alterarStatus}
              aoEditar={setEditando}
            />
            <aside className="tarefas-lado" aria-label="Compras e divisão">
              <ListaCompras key={idosoId} tarefas={doIdoso} podeCriar={podeCriar} podeComprar={pode('tarefas.compras')} aoComprar={comprar} />
              {/* a divisão conta a rede inteira, senão cada perfil vê só a sua parte */}
              <DivisaoCuidado membros={membros} tarefas={tarefas.filter((t) => t.idosoId === idosoId)} />
            </aside>
          </div>
        </>
      )}

      {podeCriar && (
        <button type="button" className="fab" onClick={() => setCriando(true)}>
          <IconeMais />
          Nova tarefa
        </button>
      )}

      {criando && podeCriar && (
        <FormTarefa
          idoso={idoso}
          membros={membros}
          tarefas={doIdoso}
          aoSalvar={cadastrar}
          aoFechar={fecharForm}
        />
      )}

      {editando && podeEditar && (
        <FormTarefa
          key={editando.id}
          idoso={idoso}
          membros={membros}
          tarefas={doIdoso}
          editando={editando}
          aoSalvar={salvarEdicao}
          aoFechar={fecharForm}
        />
      )}

      <Toast aviso={aviso} />
    </Shell>
  );
}
