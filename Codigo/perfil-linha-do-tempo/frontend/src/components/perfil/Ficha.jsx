/* Perfil do idoso como ficha de cuidado: a carteirinha com o que importa numa emergência,
   e duas folhas com o resto (saúde e mobilidade; dia a dia, pessoas e dados). Tudo numa página,
   sem abas: quem abre o perfil costuma procurar uma resposta rápida. */
import { useRef, useState } from "react";
import Retrato from "@ds/Retrato.jsx";
import Icon from "../Icon.jsx";
import {
  calcularIdade,
  formatarData,
  getContatoPrincipal,
  getIniciais,
  getNomeCurto,
  getPrimeiroNome,
  getTelLink,
  ordenarPorHorario
} from "../../utils/formatadores.js";

/* a escala de mobilidade, do mais autônomo ao que precisa de mais ajuda */
const NIVEIS = ["Independente", "Parcial", "Dependente"];

function Escala({ nivel, clara = false }) {
  const posicao = Math.max(0, NIVEIS.indexOf(nivel));
  return (
    <span className={"escala" + (clara ? " escala--clara" : "")} role="img" aria-label={"Mobilidade: " + nivel}>
      {NIVEIS.map(function (n, i) {
        return <span key={n} className={"escala-ponto" + (i <= posicao ? " escala-ponto--cheio" : "")} />;
      })}
    </span>
  );
}

function Fato({ rotulo, alerta = false, children }) {
  return (
    <div className={"fato" + (alerta ? " fato--alerta" : "")}>
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/* ---------- carteirinha ---------- */

/* retrato da carteirinha; quem pode troca a foto por aqui */
function RetratoCarteirinha({ idoso, foto, onFoto }) {
  const entrada = useRef(null);
  const [enviando, setEnviando] = useState(false);

  async function trocar(arquivo) {
    setEnviando(true);
    await onFoto(arquivo);
    setEnviando(false);
  }

  return (
    <div className="carteirinha-foto">
      <Retrato className="carteirinha-retrato" nome={idoso.nome} foto={foto} />
      {onFoto && (
        <div className="carteirinha-foto-acoes">
          <button type="button" className="foto-botao" disabled={enviando} onClick={function () {
            entrada.current.click();
          }}>
            {enviando ? "Enviando…" : foto ? "Trocar foto" : "Pôr foto"}
          </button>
          {foto && !enviando && (
            <button type="button" className="foto-botao foto-botao--tirar" onClick={function () {
              trocar(null);
            }}>
              Tirar
            </button>
          )}
          <input ref={entrada} type="file" accept="image/*" hidden onChange={function (e) {
            const arquivo = e.target.files[0];
            e.target.value = "";
            if (arquivo) trocar(arquivo);
          }} />
        </div>
      )}
    </div>
  );
}

export function Carteirinha({ idoso, foto, onFoto, onEditar }) {
  const idade = calcularIdade(idoso.dataNascimento);
  const contato = getContatoPrincipal(idoso);
  const alergias = idoso.alergias || [];
  const cuidador = idoso.cuidadores?.[0];
  const nivel = idoso.mobilidade?.nivel || "Independente";

  return (
    <section className="carteirinha" aria-labelledby="nomeIdoso">
      <div className="carteirinha-topo">
        <RetratoCarteirinha idoso={idoso} foto={foto} onFoto={onFoto} />
        <div className="carteirinha-nome">
          <h2 id="nomeIdoso">{idoso.nome}</h2>
          <p>
            {idoso.apelido && idoso.apelido !== getPrimeiroNome(idoso.nome) ? "Chamado de " + idoso.apelido + ", " : ""}
            {idade} anos, nasceu em {formatarData(idoso.dataNascimento)}
          </p>
        </div>
        <div className="carteirinha-acoes">
          {contato && (
            <a className="btn btn-claro" href={getTelLink(contato.telefone)}>
              <Icon name="phone" />
              Ligar para {getPrimeiroNome(contato.nome)}
            </a>
          )}
          {onEditar && (
            <button type="button" className="btn btn-escuro-contorno" onClick={onEditar}>
              <Icon name="edit" />
              Editar perfil
            </button>
          )}
        </div>
      </div>

      <dl className="carteirinha-fatos">
        <Fato rotulo="Tipo sanguíneo">{idoso.tipoSanguineo || "Não informado"}</Fato>
        <Fato rotulo="Alergias" alerta={alergias.length > 0}>
          {alergias.length > 0 ? <><Icon name="alert" />{alergias.join(", ")}</> : "Nenhuma registrada"}
        </Fato>
        <Fato rotulo="Mobilidade">
          <Escala nivel={nivel} clara />
          {nivel}
        </Fato>
        <Fato rotulo="Cuidador(a)">{cuidador ? cuidador.nome : "Ninguém ainda"}</Fato>
      </dl>
    </section>
  );
}

/* ---------- folhas ---------- */

function Secao({ icone, titulo, extra, children }) {
  return (
    <section className="folha-secao">
      <h3>
        <Icon name={icone} />
        <span>{titulo}</span>
        {extra && <small>{extra}</small>}
      </h3>
      {children}
    </section>
  );
}

const vazio = (texto) => <p className="folha-vazio">{texto}</p>;

function Chips({ itens, ajuda = false }) {
  if (!itens || itens.length === 0) return vazio("Nada registrado.");
  return (
    <ul className="ficha-chips">
      {itens.map(function (item) {
        return <li key={item} className={ajuda ? "ficha-chip ficha-chip--ajuda" : "ficha-chip"}>{item}</li>;
      })}
    </ul>
  );
}

/* horário à esquerda, como numa folha de plantão */
function Horarios({ itens, vazioTexto, linha }) {
  if (itens.length === 0) return vazio(vazioTexto);
  return (
    <ol className="horarios">
      {itens.map(function (item, n) {
        return (
          <li key={item.horario + n}>
            <time>{item.horario}</time>
            <span>{linha(item)}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function FolhaSaude({ idoso }) {
  const remedios = ordenarPorHorario(idoso.medicamentos || []);
  const mob = idoso.mobilidade || {};
  return (
    <article className="folha" aria-label="Saúde e mobilidade">
      <Secao icone="pill" titulo="Remédios em uso" extra={remedios.length === 1 ? "1 horário" : remedios.length + " horários"}>
        <Horarios itens={remedios} vazioTexto="Nenhum remédio cadastrado."
          linha={(m) => <><strong>{m.nome}</strong>{m.dose && <small>{m.dose}</small>}</>} />
      </Secao>

      <Secao icone="heart" titulo="Condições de saúde">
        <Chips itens={idoso.condicoes} />
      </Secao>

      <Secao icone="accessibility" titulo="Mobilidade">
        <p className="mobilidade-nivel">
          <Escala nivel={mob.nivel || "Independente"} />
          <strong>{mob.nivel || "Independente"}</strong>
        </p>
        {mob.descricao && <p className="folha-texto">{mob.descricao}</p>}
        <p className="folha-rotulo">Equipamentos</p>
        <Chips itens={mob.equipamentos} />
        <p className="folha-rotulo">Precisa de ajuda para</p>
        <Chips itens={mob.precisaAjudaPara} ajuda />
      </Secao>
    </article>
  );
}

export function FolhaDia({ idoso }) {
  const rotina = ordenarPorHorario(idoso.rotina || []);
  const contatos = idoso.contatos || [];
  const equipe = idoso.cuidadores || [];
  const dados = [
    ["Sexo", idoso.sexo],
    ["Telefone", idoso.telefone],
    ["Endereço", idoso.endereco],
    ["Plano de saúde", idoso.planoSaude]
  ];

  return (
    <article className="folha" aria-label="Dia a dia, pessoas e dados">
      <Secao icone="clock" titulo="Rotina do dia">
        <Horarios itens={rotina} vazioTexto="Nenhuma rotina cadastrada." linha={(r) => <strong>{r.atividade}</strong>} />
      </Secao>

      <Secao icone="file-text" titulo={"Sobre " + getNomeCurto(idoso)}>
        {idoso.sobre ? <p className="folha-texto">{idoso.sobre}</p> : vazio("Nenhuma descrição ainda.")}
        {idoso.observacoes && (
          <p className="folha-recado"><strong>Para a equipe:</strong> {idoso.observacoes}</p>
        )}
      </Secao>

      <Secao icone="phone" titulo="Contatos de emergência">
        {contatos.length === 0 ? vazio("Nenhum contato de emergência.") : (
          <ul className="pessoas">
            {contatos.map(function (c) {
              return (
                <li key={c.nome + c.telefone}>
                  <span className="pessoa-inicial" aria-hidden="true">{getIniciais(c.nome)}</span>
                  <span className="pessoa-texto">
                    <strong>{c.nome}{c.principal && <em>Principal</em>}</strong>
                    <small>{[c.parentesco, c.telefone].filter(Boolean).join(", ")}</small>
                  </span>
                  <a className="pessoa-ligar" href={getTelLink(c.telefone)} aria-label={"Ligar para " + c.nome}>
                    <Icon name="phone" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </Secao>

      <Secao icone="users" titulo="Equipe de cuidado">
        {equipe.length === 0 ? vazio("Nenhum cuidador vinculado.") : (
          <ul className="pessoas">
            {equipe.map(function (c) {
              return (
                <li key={c.nome}>
                  <span className="pessoa-inicial pessoa-inicial--equipe" aria-hidden="true">{getIniciais(c.nome)}</span>
                  <span className="pessoa-texto">
                    <strong>{c.nome}</strong>
                    <small>{[c.funcao, c.turno].filter(Boolean).join(", ")}</small>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Secao>

      <Secao icone="user" titulo="Dados pessoais">
        <dl className="dados">
          {dados.map(function ([rotulo, valor]) {
            return (
              <div key={rotulo}>
                <dt>{rotulo}</dt>
                <dd className={valor ? "" : "dados-vazio"}>{valor || "Não informado"}</dd>
              </div>
            );
          })}
        </dl>
      </Secao>
    </article>
  );
}
