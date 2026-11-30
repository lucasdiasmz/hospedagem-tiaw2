/* Meu perfil: a conta do familiar e do cuidador (o idoso tem o Perfil dele, com a ficha de saúde).
   Foto, nome e telefone, e as pessoas que ele acompanha. Abre pelo cartão com o nome, no menu. */
import { useEffect, useRef, useState } from "react";
import { TELAS, urlApi } from "@ds/navegacao.js";
import { usePermissoes } from "@ds/permissoes.js";
import { salvarPreferencias } from "@ds/preferencias.js";
import Retrato, { fotoDoIdoso, reduzirFoto, trocarFotoDaConta } from "@ds/Retrato.jsx";
import { buscarIdosos, pedir } from "@ds/sessao.js";
import { TAMANHO_TELEFONE, formatarTelefone, telefoneValido } from "@ds/telefone.js";
import Toast from "../components/Toast.jsx";
import { EstadoCarregando, EstadoErro } from "../components/Estado.jsx";
import Icon from "../components/Icon.jsx";
import MeuTrabalho from "../components/perfil/MeuTrabalho.jsx";
import "../styles/ficha.css";

const NOME_PAPEL = { cliente: "Familiar responsável", cuidador: "Cuidador(a)" };

async function chamar(caminho, opcoes) {
  const resposta = await pedir(urlApi("inicio") + caminho, opcoes);
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(corpo.erro || "O servidor não respondeu como esperado.");
  return corpo;
}

export default function MinhaConta() {
  const { perfil } = usePermissoes();
  const [conta, setConta] = useState(null);
  const [idosos, setIdosos] = useState([]);
  const [form, setForm] = useState({ nome: "", telefone: "" });
  const [erro, setErro] = useState("");
  const [erroForm, setErroForm] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [toast, setToast] = useState(null);
  const entrada = useRef(null);

  useEffect(function () {
    document.title = "AcessaMob | Meu perfil";
    /* o idoso tem o Perfil dele */
    if (perfil === "idoso") {
      window.location.replace(TELAS.perfis);
      return;
    }
    chamar("/api/usuarios/eu")
      .then(function (eu) {
        setConta(eu);
        setForm({ nome: eu.nome, telefone: formatarTelefone(eu.telefone || "") });
      })
      .catch((e) => setErro(e.message));
    buscarIdosos().then(setIdosos).catch(() => setIdosos([]));
  }, [perfil]);

  async function salvar(e) {
    e.preventDefault();
    if (form.nome.trim().split(/\s+/).length < 2) return setErroForm("Escreva nome e sobrenome.");
    if (!telefoneValido(form.telefone)) {
      document.getElementById("conta-telefone")?.focus();
      return setErroForm("Informe o seu telefone, com DDD.");
    }
    setErroForm("");
    setSalvando(true);
    try {
      const eu = await chamar("/api/usuarios/eu", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: form.nome.trim(), telefone: form.telefone })
      });
      setConta(eu);
      salvarPreferencias({ nome: eu.nome });
      setToast({ texto: "Dados salvos.", id: Date.now() });
    } catch (falha) {
      setErroForm(falha.message);
    } finally {
      setSalvando(false);
    }
  }

  async function trocarFoto(arquivo) {
    setEnviandoFoto(true);
    try {
      const dados = arquivo ? await reduzirFoto(arquivo) : null;
      const { fotoEm } = await trocarFotoDaConta(dados);
      setConta({ ...conta, fotoEm, foto: fotoEm ? { usuarioId: conta.id, fotoEm } : null });
      setToast({ texto: arquivo ? "Foto atualizada." : "Foto removida.", id: Date.now() });
    } catch (falha) {
      setToast({ texto: falha.message, tipo: "erro", id: Date.now() });
    } finally {
      setEnviandoFoto(false);
    }
  }

  if (erro) {
    return <div className="pagina"><EstadoErro titulo="Não foi possível abrir o seu perfil" mensagem={erro} onTentarDeNovo={() => window.location.reload()} /></div>;
  }
  if (!conta) return <div className="pagina"><EstadoCarregando texto="Carregando o seu perfil..." /></div>;

  return (
    <div className="pagina">
      <div className="page-head">
        <div>
          <h1>Meu perfil</h1>
          <p className="subtitle">{conta.papel === "cuidador" ? "Seus dados e o seu trabalho, do jeito que idosos e famílias veem." : "Como a família e a equipe veem você no AcessaMob."}</p>
        </div>
      </div>

      <div className="ficha">
        <section className="carteirinha" aria-labelledby="nomeConta">
          <div className="carteirinha-topo">
            <div className="carteirinha-foto">
              <Retrato className="carteirinha-retrato" nome={conta.nome} foto={conta.foto} />
              <div className="carteirinha-foto-acoes">
                <button type="button" className="foto-botao" disabled={enviandoFoto} onClick={() => entrada.current.click()}>
                  {enviandoFoto ? "Enviando…" : conta.foto ? "Trocar foto" : "Pôr foto"}
                </button>
                {conta.foto && !enviandoFoto && (
                  <button type="button" className="foto-botao foto-botao--tirar" onClick={() => trocarFoto(null)}>Tirar</button>
                )}
                <input ref={entrada} type="file" accept="image/*" hidden onChange={function (e) {
                  const arquivo = e.target.files[0];
                  e.target.value = "";
                  if (arquivo) trocarFoto(arquivo);
                }} />
              </div>
            </div>
            <div className="carteirinha-nome">
              <h2 id="nomeConta">{conta.nome}</h2>
              <p>{NOME_PAPEL[conta.papel] || ""}</p>
            </div>
          </div>
          <dl className="carteirinha-fatos carteirinha-fatos--dois">
            <div className="fato"><dt>E-mail de acesso</dt><dd>{conta.email}</dd></div>
            <div className="fato"><dt>Telefone</dt><dd>{formatarTelefone(conta.telefone || "") || "Não informado"}</dd></div>
          </dl>
        </section>

        <div className="ficha-folhas">
          <form className="folha" onSubmit={salvar} noValidate>
            <div className="folha-secao form-dados">
              <h3><Icon name="user" /><span>Seus dados</span></h3>
              <label className="campo">
                Nome completo
                <input type="text" autoComplete="name" maxLength="80" value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })} />
              </label>
              <label className="campo campo-telefone">
                <span>Telefone <span className="obrigatorio">(obrigatório)</span></span>
                <input id="conta-telefone" type="tel" inputMode="numeric" autoComplete="tel-national" required
                  maxLength={TAMANHO_TELEFONE} placeholder="(31) 99999-1234" value={form.telefone}
                  onChange={(e) => setForm({ ...form, telefone: formatarTelefone(e.target.value) })} />
              </label>
              {erroForm && <p className="erro-form" role="alert">{erroForm}</p>}
              <div className="form-dados-botoes">
                <button type="submit" className="btn btn-primario" disabled={salvando}>
                  <Icon name="check" />
                  {salvando ? "Salvando…" : "Salvar dados"}
                </button>
              </div>
            </div>
          </form>

          <section className="folha" aria-labelledby="conta-idosos">
            <div className="folha-secao">
              <h3 id="conta-idosos"><Icon name="users" /><span>Quem você acompanha</span></h3>
              {idosos.length === 0 ? (
                <p className="folha-vazio">Ninguém ainda. <a href={TELAS.vincular}>Vincular um idoso</a></p>
              ) : (
                <ul className="pessoas">
                  {idosos.map(function (i) {
                    return (
                      <li key={i.id}>
                        <Retrato className="pessoa-inicial" nome={i.nome} foto={fotoDoIdoso(i)} />
                        <span className="pessoa-texto">
                          <strong>{i.nome}</strong>
                          {i.apelido && i.apelido !== i.nome.split(" ")[0] && <small>Chamado de {i.apelido}</small>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <a className="btn conta-vincular" href={TELAS.vincular}><Icon name="plus" />Acompanhar mais alguém</a>
            </div>
          </section>
        </div>

        {/* o cuidador detalha o trabalho para quem procura cuidadores; remonta quando o telefone muda (aviso do WhatsApp) */}
        {conta.papel === "cuidador" && (
          <MeuTrabalho key={conta.telefone || ""} aoSalvar={(texto) => setToast({ texto, id: Date.now() })} />
        )}
      </div>

      <Toast toast={toast} onFechar={() => setToast(null)} />
    </div>
  );
}
