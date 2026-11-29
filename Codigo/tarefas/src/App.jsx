import { useCallback, useEffect, useState } from 'react';
import Shell from '@ds/Shell.jsx';
import Toast from '@ds/Toast.jsx';
import { AvisoEspera, Estado, PaginaTopo } from '@ds/Componentes.jsx';
import { IconeMais } from '@ds/Icones.jsx';
import { TELAS } from '@ds/navegacao.js';
import DivisaoCuidado from './components/DivisaoCuidado.jsx';
import FormTarefa from './components/FormTarefa.jsx';
import ListaCompras from './components/ListaCompras.jsx';
import ListaTarefas from './components/ListaTarefas.jsx';
import { criarTarefa, listarIdosos, listarTarefas, marcarComprados, mudarStatus } from './services/api.js';
import { NOME_STATUS, atrasada } from './utils/tarefas.js';
import { usePermissoes } from '@ds/permissoes.js';

/* Tarefas da rede: um resumo, a lista agrupada pelo prazo e, ao lado (embaixo no celular),
   a lista de compras e quem está com cada tarefa. */

export default function App() {
  const [tarefas, setTarefas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroApi, setErroApi] = useState('');
  const [idosos, setIdosos] = useState([]);
  const [eu, setEu] = useState(null);
  const [idosoId, setIdosoId] = useState(null);
  const [criando, setCriando] = useState(false);
  const [aviso, setAviso] = useState(null);

  const idoso = idosos.find((i) => i.id === idosoId);
  const membros = idoso?.membros || [];
  /* familiar vê e cria todas; cuidador vê só as tarefas em que é o responsável */
  const { pode } = usePermissoes();
  const podeCriar = pode('tarefas.criar') && Boolean(idoso);
  const doIdoso = tarefas.filter((t) => t.idosoId === idosoId && (pode('tarefas.todas') || t.responsavelId === eu));
  const pendentes = doIdoso.filter((t) => t.status !== 'concluido').length;
  const atrasadas = doIdoso.filter(atrasada).length;
  const concluidas = doIdoso.length - pendentes;
  const podeMudar = pode('tarefas.mudarStatus');

  useEffect(() => {
    Promise.all([listarIdosos(), listarTarefas()])
      .then(([rede, lista]) => {
        setEu(rede.eu);
        setIdosos(rede.idosos);
        setIdosoId(rede.idosos[0]?.id || null);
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

  const fecharForm = useCallback(() => setCriando(false), []);

  return (
    <Shell tela="tarefas">
      <PaginaTopo
        titulo="Tarefas"
        subtitulo={idoso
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
              onClick={() => setIdosoId(i.id)}>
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
              podeCriar={podeCriar}
              aoMudarStatus={alterarStatus}
            />
            <aside className="tarefas-lado" aria-label="Compras e divisão">
              <ListaCompras key={idosoId} tarefas={doIdoso} podeCriar={podeCriar} aoComprar={comprar} />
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

      <Toast aviso={aviso} />
    </Shell>
  );
}
