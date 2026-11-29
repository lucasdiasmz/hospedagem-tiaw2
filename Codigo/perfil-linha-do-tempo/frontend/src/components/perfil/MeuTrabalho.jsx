/* Meu trabalho (Meu perfil do cuidador): o que aparece para idosos e famílias na tela Cuidadores.
   Apresentação, experiência, serviços, dias e horário, valor, o que faz e o que não faz,
   e se aceita conversar pelo WhatsApp. Salva na API dos cuidadores (PUT /api/cuidadores/eu). */
import { useEffect, useState } from "react";
import { TELAS, urlApi } from "@ds/navegacao.js";
import { pedir } from "@ds/sessao.js";
import Icon from "../Icon.jsx";

const EXPERIENCIAS = [
  ["0-1", "Menos de 1 ano"],
  ["1-3", "1 a 3 anos"],
  ["3-5", "3 a 5 anos"],
  ["5-10", "5 a 10 anos"],
  ["10+", "Mais de 10 anos"]
];
const SERVICOS = [
  ["acompanhante", "Acompanhante", "Ajuda na rotina: banho, refeições, remédios, consultas"],
  ["companhia", "Companhia", "Conversa, passeios, leitura e atividades"],
  ["tecnico-enfermagem", "Técnico de enfermagem", "Curativos, sondas e outros cuidados de saúde"],
  ["outro", "Outro", "Algo diferente: conte na apresentação"]
];
const DIAS = [["seg", "Seg"], ["ter", "Ter"], ["qua", "Qua"], ["qui", "Qui"], ["sex", "Sex"], ["sab", "Sáb"], ["dom", "Dom"]];

async function chamar(opcoes) {
  let resposta;
  try {
    resposta = await pedir(urlApi("cuidadores") + "/api/cuidadores/eu", opcoes);
  } catch {
    throw new Error("Sem conexão com o servidor. Confira a internet e tente de novo.");
  }
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(corpo.mensagem || "Não foi possível salvar.");
  return corpo;
}

/* listas viram texto de uma linha por item no formulário */
const emLinhas = (lista) => (lista || []).join("\n");
const deLinhas = (texto) => texto.split("\n").map((l) => l.trim()).filter(Boolean);

function paraForm(t) {
  return {
    ...t,
    especialidades: (t.especialidades || []).join(", "),
    qualificacoes: emLinhas(t.qualificacoes),
    fazNoAtendimento: emLinhas(t.fazNoAtendimento),
    naoFaz: emLinhas(t.naoFaz),
    diferenciais: emLinhas(t.diferenciais),
    valorHora: t.valorHora === null ? "" : t.valorHora.toFixed(2).replace(".", ",")
  };
}

export default function MeuTrabalho({ aoSalvar }) {
  const [f, setF] = useState(null);
  const [temCelular, setTemCelular] = useState(true);
  const [cuidadorId, setCuidadorId] = useState("");
  const [erroCarregar, setErroCarregar] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  function receber(t) {
    setF(paraForm(t));
    setTemCelular(t.temCelular);
    setCuidadorId(t.id);
  }

  useEffect(function () {
    chamar().then(receber).catch((e) => setErroCarregar(e.message));
  }, []);

  if (erroCarregar) return <section className="folha"><p className="folha-secao erro-form" role="alert">{erroCarregar}</p></section>;
  if (!f) return null;

  const mudar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });
  const alternar = (campo, valor) => setF({
    ...f,
    [campo]: f[campo].includes(valor) ? f[campo].filter((v) => v !== valor) : [...f[campo], valor]
  });

  async function enviar(e) {
    e.preventDefault();
    if (f.sobre.trim().length < 40) {
      document.getElementById("trabalho-sobre")?.focus();
      return setErro("Escreva uma apresentação com pelo menos 40 letras: como você trabalha e com quem.");
    }
    if (!f.experiencia) return setErro("Escolha quanto tempo de experiência você tem.");
    if (!f.servicos.length) return setErro("Marque pelo menos um serviço que você oferece.");
    setErro("");
    setSalvando(true);
    try {
      const salvo = await chamar({
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...f,
          especialidades: f.especialidades.split(",").map((s) => s.trim()).filter(Boolean),
          qualificacoes: deLinhas(f.qualificacoes),
          fazNoAtendimento: deLinhas(f.fazNoAtendimento),
          naoFaz: deLinhas(f.naoFaz),
          diferenciais: deLinhas(f.diferenciais),
          valorHora: f.valorHora.trim() === "" ? null : f.valorHora
        })
      });
      receber(salvo);
      aoSalvar("Seu trabalho foi salvo. Idosos e famílias já veem as mudanças.");
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form className="form-dados trabalho" onSubmit={enviar} noValidate aria-labelledby="trabalho-titulo">
      <div className="trabalho-topo">
        <div>
          <h2 id="trabalho-titulo">Meu trabalho</h2>
          <p>É o que idosos e famílias leem antes de chamar você. Quanto mais claro, mais fácil confiar.</p>
        </div>
        {cuidadorId && (
          <a className="btn" href={TELAS.cuidadores + "perfil.html?id=" + encodeURIComponent(cuidadorId)}>
            <Icon name="eye" />Ver como aparece
          </a>
        )}
      </div>

      <section className="folha">
        <div className="folha-secao">
          <h3><Icon name="message" /><span>Apresentação</span></h3>
          <label className="campo">
            Conte como você trabalha, com quem já cuidou e do que mais gosta no trabalho
            <textarea id="trabalho-sobre" rows="5" maxLength="1200" value={f.sobre} onChange={mudar("sobre")}
              placeholder="Ex.: Cuido de idosos há 6 anos, principalmente de quem usa andador. Mantenho a rotina da casa e deixo tudo anotado para a família no fim do dia." />
            <small className="form-dados-ajuda">{f.sobre.trim().length < 40 ? "Pelo menos 40 letras" : f.sobre.length + " de 1200"}</small>
          </label>
          <div className="form-dados-grade">
            <label className="campo">
              Tempo de experiência
              <select value={f.experiencia} onChange={mudar("experiencia")}>
                <option value="">Escolha</option>
                {EXPERIENCIAS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
              </select>
            </label>
            <label className="campo">
              <span>Especialidades <span className="opcional">(separe por vírgula)</span></span>
              <input type="text" maxLength="300" value={f.especialidades} onChange={mudar("especialidades")}
                placeholder="Ex.: Alzheimer, Prevenção de quedas" />
            </label>
          </div>
        </div>

        <div className="folha-secao">
          <h3><Icon name="heart" /><span>Serviços que você oferece</span></h3>
          <div className="trabalho-servicos" role="group" aria-label="Serviços">
            {SERVICOS.map(([v, r, dica]) => (
              <label key={v} className="trabalho-servico">
                <input type="checkbox" checked={f.servicos.includes(v)} onChange={() => alternar("servicos", v)} />
                <span><strong>{r}</strong><small>{dica}</small></span>
              </label>
            ))}
          </div>
        </div>

        <div className="folha-secao">
          <h3><Icon name="clock" /><span>Quando e onde você atende</span></h3>
          <fieldset className="trabalho-dias">
            <legend>Dias da semana</legend>
            <div className="pilulas">
              {DIAS.map(([v, r]) => (
                <button key={v} type="button" className="pilula" aria-pressed={f.dias.includes(v)} onClick={() => alternar("dias", v)}>{r}</button>
              ))}
            </div>
          </fieldset>
          <div className="form-dados-grade">
            <label className="campo">
              Das
              <input type="time" value={f.inicio} onChange={mudar("inicio")} />
            </label>
            <label className="campo">
              Até
              <input type="time" value={f.fim} onChange={mudar("fim")} />
            </label>
            <label className="campo form-dados-largo">
              <span>Observação sobre os horários <span className="opcional">(opcional)</span></span>
              <input type="text" maxLength="120" value={f.descricao} onChange={mudar("descricao")} placeholder="Ex.: Faço pernoite com aviso de 2 dias" />
            </label>
            <label className="campo">
              Bairro
              <input type="text" maxLength="60" value={f.bairro} onChange={mudar("bairro")} />
            </label>
            <label className="campo">
              Cidade
              <input type="text" maxLength="60" value={f.cidade} onChange={mudar("cidade")} />
            </label>
            <label className="campo">
              <span>Valor por hora (R$) <span className="opcional">(em branco: a combinar)</span></span>
              <input type="text" inputMode="decimal" maxLength="7" value={f.valorHora} onChange={mudar("valorHora")} placeholder="Ex.: 35,00" />
            </label>
          </div>
        </div>

        <div className="folha-secao">
          <h3><Icon name="clipboard" /><span>No atendimento</span></h3>
          <p className="form-dados-dica">Um item por linha. Deixar claro o que você não faz evita desentendimento com a família.</p>
          <div className="form-dados-grade">
            <label className="campo">
              O que você faz
              <textarea rows="5" value={f.fazNoAtendimento} onChange={mudar("fazNoAtendimento")}
                placeholder={"Banho e higiene\nDar os remédios no horário\nAcompanhar em consultas"} />
            </label>
            <label className="campo">
              O que você não faz
              <textarea rows="5" value={f.naoFaz} onChange={mudar("naoFaz")}
                placeholder={"Faxina pesada\nPernoite"} />
            </label>
            <label className="campo">
              <span>Cursos e registros <span className="opcional">(COREN, cursos, certificados)</span></span>
              <textarea rows="4" value={f.qualificacoes} onChange={mudar("qualificacoes")}
                placeholder={"Curso de Cuidador de Idosos\nPrimeiros socorros"} />
            </label>
            <label className="campo">
              <span>Diferenciais <span className="opcional">(opcional)</span></span>
              <textarea rows="4" value={f.diferenciais} onChange={mudar("diferenciais")}
                placeholder={"Tenho carro para levar a consultas\nFalo libras"} />
            </label>
          </div>
        </div>

        <div className="folha-secao">
          <h3><Icon name="phone" /><span>Contato pelo WhatsApp</span></h3>
          <label className="interruptor">
            <span className="interruptor-texto">
              <strong>Receber mensagens de idosos e famílias pelo WhatsApp</strong>
              <small>Aparece o botão "Conversar no WhatsApp" no seu perfil. O número usado é o telefone da sua conta.</small>
            </span>
            <input type="checkbox" role="switch" checked={f.contatoWhatsapp}
              onChange={(e) => setF({ ...f, contatoWhatsapp: e.target.checked })} />
          </label>
          {f.contatoWhatsapp && !temCelular && (
            <p className="trabalho-alerta" role="status">
              O botão só aparece com um celular na sua conta. Coloque um número com 9 dígitos em "Seus dados", logo acima.
            </p>
          )}
        </div>

        <div className="folha-secao">
          {erro && <p className="erro-form" role="alert">{erro}</p>}
          <div className="form-dados-botoes">
            <button type="submit" className="btn btn-primario" disabled={salvando}>
              <Icon name="check" />
              {salvando ? "Salvando…" : "Salvar meu trabalho"}
            </button>
          </div>
        </div>
      </section>
    </form>
  );
}
