import { useEffect, useState } from "react";
import Icon from "../components/Icon.jsx";
import SeletorIdoso from "../components/SeletorIdoso.jsx";
import { EstadoCarregando, EstadoErro, EstadoVazio } from "../components/Estado.jsx";
import NavegadorData from "../components/linha-do-tempo/NavegadorData.jsx";
import { useIdosos } from "../hooks/useIdosos.js";
import { usePreferencias } from "@ds/preferencias.js";
import { buscarHistorico } from "../services/api.js";
import { hojeNoFuso } from "../utils/datas.js";
import { getNomeCurto } from "../utils/formatadores.js";

/* Linha do tempo: só para ver. Todos da rede (idoso, familiar e cuidador) acompanham o que foi feito
   com o idoso a cada dia: remédios, consultas e rotina marcados no Início, anotações, pedidos de ajuda
   e tarefas da rede concluídas. Os dados vêm da API do Início (GET /api/idosos/:id/historico). */

const TIPOS = {
  medicamento: { rotulo: "Remédio", icone: "pill", grupo: "saude" },
  consulta: { rotulo: "Consulta", icone: "stethoscope", grupo: "saude" },
  agendamento: { rotulo: "Visita", icone: "calendar", grupo: "rotina" },
  tarefa: { rotulo: "Rotina", icone: "check", grupo: "rotina" },
  "tarefa-rede": { rotulo: "Tarefa da rede", icone: "clipboard", grupo: "rotina" },
  anotacao: { rotulo: "Anotação", icone: "file-text", grupo: "anotacao" },
  ajuda: { rotulo: "Pedido de ajuda", icone: "alert", grupo: "ajuda" }
};

const FILTROS = [
  { id: "todos", rotulo: "Tudo" },
  { id: "saude", rotulo: "Remédios e consultas" },
  { id: "rotina", rotulo: "Rotina e tarefas" },
  { id: "anotacao", rotulo: "Anotações" },
  { id: "ajuda", rotulo: "Ajuda" }
];

const PERIODOS = [
  { id: "madrugada", rotulo: "Madrugada", ate: "06:00", icone: "moon" },
  { id: "manha", rotulo: "Manhã", ate: "12:00", icone: "sunrise" },
  { id: "tarde", rotulo: "Tarde", ate: "18:00", icone: "sun" },
  { id: "noite", rotulo: "Noite", ate: "24:00", icone: "moon" }
];

const SITUACAO = {
  feito: { rotulo: "Feito", classe: "ldt-situacao--feito" },
  recusou: { rotulo: "Não quis", classe: "ldt-situacao--recusou" },
  aberto: { rotulo: "Em aberto", classe: "ldt-situacao--recusou" },
  atendido: { rotulo: "Atendido", classe: "ldt-situacao--feito" }
};

const DIA_CURTO = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function primeiroNome(nome) {
  return String(nome || "").trim().split(/\s+/)[0];
}

function agrupar(eventos) {
  return PERIODOS.map(function (periodo, n) {
    const desde = n === 0 ? "00:00" : PERIODOS[n - 1].ate;
    return {
      ...periodo,
      eventos: eventos.filter(function (e) {
        return e.hora >= desde && e.hora < periodo.ate;
      })
    };
  }).filter(function (g) {
    return g.eventos.length > 0;
  });
}

function Evento({ evento, euId }) {
  const tipo = TIPOS[evento.tipo] || TIPOS.anotacao;
  const situacao = SITUACAO[evento.situacao];
  let quem = "";
  if (evento.por) {
    quem = evento.por.id === euId ? "você" : primeiroNome(evento.por.nome);
  }
  const atrasou = evento.previsto && evento.situacao === "feito" && evento.hora > evento.previsto;

  return (
    <li className={"ldt-evento ldt-evento--" + evento.tipo}>
      <time className="ldt-hora">{evento.hora}</time>
      <span className="ldt-marca" aria-hidden="true"><Icon name={tipo.icone} /></span>
      <div className="ldt-evento-texto">
        <p className="ldt-evento-tipo">
          {tipo.rotulo}
          {situacao && <span className={"ldt-situacao " + situacao.classe}>{situacao.rotulo}</span>}
        </p>
        <strong>{evento.titulo}</strong>
        {(evento.detalhe || quem) && (
          <small>
            {evento.detalhe}
            {evento.detalhe && quem ? ". " : ""}
            {quem && (evento.tipo === "anotacao" ? "Escrito por " + quem : "Registrado por " + quem)}
            {atrasou ? " (previsto para " + evento.previsto + ")" : ""}
          </small>
        )}
      </div>
    </li>
  );
}

function ResumoDoDia({ resumo }) {
  const itens = [
    { rotulo: "Feitos", valor: resumo.feitos, classe: "" },
    { rotulo: "Não quis", valor: resumo.recusados, classe: resumo.recusados ? "indicador-atencao" : "" },
    { rotulo: "Sem registro", valor: resumo.semRegistro, classe: "" },
    { rotulo: "Pedidos de ajuda", valor: resumo.ajuda, classe: resumo.ajuda ? "indicador-urgente" : "" }
  ];
  return (
    <section className="card resumo-dia" aria-labelledby="resumo-dia-titulo">
      <h2 id="resumo-dia-titulo" className="card-titulo">Resumo do dia</h2>
      <div className="indicadores">
        {itens.map(function (i) {
          return (
            <div key={i.rotulo} className={"indicador " + i.classe}>
              <strong>{i.valor}</strong>
              <small>{i.rotulo}</small>
            </div>
          );
        })}
      </div>
      {resumo.previstos > 0 && (
        <p className="ldt-resumo-frase">
          {resumo.feitos} de {resumo.previstos} cuidados previstos foram marcados como feitos.
        </p>
      )}
    </section>
  );
}

/* os 7 dias até a data: a barra mostra a parte dos cuidados previstos que foi feita */
function Semana({ semana, data, onEscolher }) {
  return (
    <section className="card ldt-semana" aria-labelledby="semana-titulo">
      <h2 id="semana-titulo" className="card-titulo">Últimos 7 dias</h2>
      <ol className="ldt-semana-dias">
        {semana.map(function (d) {
          const parte = d.previstos ? Math.min(1, d.feitos / d.previstos) : 0;
          const dia = DIA_CURTO[new Date(d.data + "T12:00:00").getDay()];
          return (
            <li key={d.data}>
              <button type="button" className="ldt-semana-dia" aria-current={d.data === data ? "date" : undefined}
                aria-label={dia + " " + d.data.slice(8) + ": " + d.feitos + " de " + d.previstos + " cuidados feitos"}
                onClick={function () { onEscolher(d.data); }}>
                <span className="ldt-semana-barra" aria-hidden="true">
                  <span style={{ height: Math.round(parte * 100) + "%" }} />
                </span>
                <small>{dia}</small>
                <strong>{d.feitos}</strong>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function LinhaDoTempo() {
  const { idosos, idosoAtual, setIdosoAtualId, carregando, erro, recarregar } = useIdosos();
  const [prefs] = usePreferencias();
  const hoje = hojeNoFuso();

  const [data, setData] = useState(hoje);
  const [filtro, setFiltro] = useState("todos");
  const [historico, setHistorico] = useState(null);
  const [carregandoDia, setCarregandoDia] = useState(true);
  const [erroDia, setErroDia] = useState("");
  const [tentativa, setTentativa] = useState(0);

  const idosoId = idosoAtual ? idosoAtual.idosoId : null;

  useEffect(function () {
    document.title = "AcessaMob | Linha do tempo";
  }, []);

  useEffect(function () {
    if (!idosoId) {
      return undefined;
    }
    let ativo = true;
    setCarregandoDia(true);
    setErroDia("");
    buscarHistorico(idosoId, data)
      .then(function (dados) {
        if (ativo) setHistorico(dados);
      })
      .catch(function (falha) {
        if (ativo) {
          setHistorico(null);
          setErroDia(falha.message);
        }
      })
      .finally(function () {
        if (ativo) setCarregandoDia(false);
      });
    return function () {
      ativo = false;
    };
  }, [idosoId, data, tentativa]);

  if (carregando) {
    return (
      <div className="pagina">
        <EstadoCarregando texto="Carregando linha do tempo..." />
      </div>
    );
  }

  if (erro) {
    return (
      <div className="pagina">
        <EstadoErro titulo="Não foi possível carregar a linha do tempo" mensagem={erro} onTentarDeNovo={recarregar} />
      </div>
    );
  }

  if (!idosoAtual) {
    return (
      <div className="pagina">
        <EstadoVazio icone="users" titulo="Nenhuma pessoa vinculada ainda" texto="Cadastre a pessoa ou use um código de convite no Início." />
      </div>
    );
  }

  const nomeIdoso = getNomeCurto(idosoAtual);
  const eventos = historico ? historico.eventos : [];
  const filtrados = eventos.filter(function (e) {
    return filtro === "todos" || (TIPOS[e.tipo] && TIPOS[e.tipo].grupo === filtro);
  });

  let conteudo;
  if (carregandoDia) {
    conteudo = <EstadoCarregando texto="Buscando o que aconteceu..." />;
  } else if (erroDia) {
    conteudo = (
      <EstadoErro titulo="Não foi possível carregar este dia" mensagem={erroDia}
        onTentarDeNovo={function () { setTentativa(tentativa + 1); }} />
    );
  } else if (eventos.length === 0) {
    conteudo = (
      <EstadoVazio icone="history" titulo="Nada registrado neste dia"
        texto={"Quando alguém marcar um remédio, uma consulta ou uma anotação de " + nomeIdoso + ", aparece aqui."} />
    );
  } else if (filtrados.length === 0) {
    conteudo = (
      <div className="estado">
        <Icon name="history" />
        <strong>Nada deste tipo neste dia</strong>
        <button type="button" className="btn" onClick={function () { setFiltro("todos"); }}>Ver tudo</button>
      </div>
    );
  } else {
    conteudo = agrupar(filtrados).map(function (grupo) {
      return (
        <section key={grupo.id} className="ldt-periodo" aria-label={grupo.rotulo}>
          <h3 className="ldt-periodo-titulo"><Icon name={grupo.icone} />{grupo.rotulo}</h3>
          <ol className="ldt-eventos">
            {grupo.eventos.map(function (e) {
              return <Evento key={e.id} evento={e} euId={prefs.usuarioId} />;
            })}
          </ol>
        </section>
      );
    });
  }

  return (
    <div className="pagina">
      <div className="page-head">
        <div>
          <h1>Linha do tempo</h1>
          <p className="subtitle">O que foi feito com {nomeIdoso}, dia a dia.</p>
        </div>
        <SeletorIdoso idosos={idosos} idosoAtualId={idosoAtual.id} onTrocar={setIdosoAtualId} />
        <NavegadorData data={data} hoje={hoje} onMudarData={setData} />
      </div>

      <div className="ldt-layout">
        <section className="card ldt-main" aria-label="O que aconteceu no dia">
          <div className="pilulas ldt-filtro" role="group" aria-label="Mostrar">
            {FILTROS.map(function (f) {
              return (
                <button key={f.id} type="button" className="pilula" aria-pressed={filtro === f.id}
                  onClick={function () { setFiltro(f.id); }}>
                  {f.rotulo}
                </button>
              );
            })}
          </div>
          <div className="ldt-relatos rolavel" key={data + filtro}>{conteudo}</div>
        </section>

        <aside className="ldt-side">
          <div className="ldt-resumos rolavel">
            {historico && <ResumoDoDia resumo={historico.resumo} />}
            {historico && <Semana semana={historico.semana} data={data} onEscolher={setData} />}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default LinhaDoTempo;
