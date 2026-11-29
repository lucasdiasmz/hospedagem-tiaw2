/* Aba "Meus dados" (idoso) / "Preencher dados" (familiar) do Perfil: sobre, recado para a equipe,
   contatos de emergência e dados pessoais. Salva no mesmo perfil que a família e o cuidador veem. */
import { useState } from "react";
import { TAMANHO_TELEFONE, formatarTelefone, telefoneValido } from "@ds/telefone.js";
import Icon from "../Icon.jsx";

const SEXOS = ["", "Feminino", "Masculino", "Outro"];
const TIPOS_SANGUE = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const contatoVazio = () => ({ nome: "", parentesco: "", telefone: "", principal: false });

function inicial(idoso) {
  return {
    sobre: idoso.sobre || "",
    observacoes: idoso.observacoes || "",
    sexo: idoso.sexo || "",
    telefone: formatarTelefone(idoso.telefone || ""),
    tipoSanguineo: idoso.tipoSanguineo || "",
    /* alergias como texto, separadas por vírgula */
    alergias: (idoso.alergias || []).join(", "),
    endereco: idoso.endereco || "",
    planoSaude: idoso.planoSaude || "",
    contatos: (idoso.contatos || []).map(function (c) {
      return { nome: c.nome, parentesco: c.parentesco || "", telefone: formatarTelefone(c.telefone), principal: Boolean(c.principal) };
    })
  };
}


export default function FormDados({ idoso, proprio, onSalvar }) {
  const [f, setF] = useState(function () {
    return inicial(idoso);
  });
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const nome = proprio ? "você" : (idoso.apelido || idoso.nome.split(" ")[0]);

  const mudar = (campo) => (e) => setF({ ...f, [campo]: e.target.value });

  function mudarContato(i, campo, valor) {
    setF({
      ...f,
      contatos: f.contatos.map(function (c, n) {
        if (campo === "principal") return { ...c, principal: n === i };
        if (n !== i) return c;
        return { ...c, [campo]: campo === "telefone" ? formatarTelefone(valor) : valor };
      })
    });
  }

  function tirarContato(i) {
    setF({ ...f, contatos: f.contatos.filter((_, n) => n !== i) });
  }

  async function enviar(e) {
    e.preventDefault();
    const contatos = f.contatos.filter((c) => c.nome.trim() || c.telefone.trim());
    if (contatos.some((c) => !c.nome.trim())) return setErro("Escreva o nome de cada contato de emergência.");
    if (contatos.some((c) => !telefoneValido(c.telefone))) return setErro("Confira o telefone dos contatos, com DDD.");
    if (!telefoneValido(f.telefone)) {
      document.getElementById("dados-telefone")?.focus();
      return setErro(proprio ? "Informe o seu telefone, com DDD." : "Informe o telefone, com DDD.");
    }
    const alergias = f.alergias.split(",").map((a) => a.trim()).filter(Boolean);
    /* sempre há um contato principal, se houver contatos */
    if (contatos.length && !contatos.some((c) => c.principal)) contatos[0].principal = true;

    setErro("");
    setSalvando(true);
    try {
      await onSalvar({ ...f, alergias, contatos });
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form className="form-dados" onSubmit={enviar} noValidate>
      <section className="folha">
        <div className="folha-secao">
          <h3><Icon name="file-text" /><span>{proprio ? "Sobre você" : "Sobre " + nome}</span></h3>
          <label className="campo">
            {proprio ? "Do que você gosta, como prefere ser tratado(a)" : "Do que gosta, como prefere ser tratado(a)"}
            <textarea rows="3" maxLength="400" value={f.sobre} onChange={mudar("sobre")}
              placeholder="Ex.: Gosta de música e de ouvir rádio pela manhã." />
          </label>
          <label className="campo">
            Recado para a equipe <span className="opcional">(opcional)</span>
            <textarea rows="2" maxLength="300" value={f.observacoes} onChange={mudar("observacoes")}
              placeholder="Ex.: Usar o andador para ir ao banheiro à noite." />
          </label>
        </div>

        <div className="folha-secao">
          <h3><Icon name="phone" /><span>Contatos de emergência</span></h3>
          <p className="form-dados-dica">Quem ligar primeiro numa emergência. Marque o contato principal.</p>
          <ul className="contatos-form">
            {f.contatos.map(function (c, i) {
              return (
                <li key={i}>
                  <label className="campo">
                    Nome
                    <input type="text" maxLength="80" value={c.nome} onChange={(e) => mudarContato(i, "nome", e.target.value)} />
                  </label>
                  <label className="campo">
                    Parentesco
                    <input type="text" maxLength="40" placeholder="Ex.: Filha" value={c.parentesco}
                      onChange={(e) => mudarContato(i, "parentesco", e.target.value)} />
                  </label>
                  <label className="campo">
                    Telefone
                    <input type="tel" inputMode="numeric" maxLength={TAMANHO_TELEFONE} placeholder="(31) 99999-1234" value={c.telefone}
                      onChange={(e) => mudarContato(i, "telefone", e.target.value)} />
                  </label>
                  <div className="contato-acoes">
                    <label className="contato-principal">
                      <input type="radio" name="principal" checked={c.principal} onChange={() => mudarContato(i, "principal", true)} />
                      Principal
                    </label>
                    <button type="button" className="btn btn-texto" onClick={() => tirarContato(i)}>Tirar</button>
                  </div>
                </li>
              );
            })}
          </ul>
          <button type="button" className="btn" onClick={() => setF({ ...f, contatos: [...f.contatos, contatoVazio()] })}>
            <Icon name="plus" />
            Adicionar contato
          </button>
        </div>

        <div className="folha-secao">
          <h3><Icon name="user" /><span>Dados pessoais</span></h3>
          <div className="form-dados-grade">
            <label className="campo">
              Sexo
              <select value={f.sexo} onChange={mudar("sexo")}>
                {SEXOS.map((s) => <option key={s} value={s}>{s || "Prefiro não informar"}</option>)}
              </select>
            </label>
            <label className="campo campo-telefone">
              <span>Telefone <span className="obrigatorio">(obrigatório)</span></span>
              <input id="dados-telefone" type="tel" inputMode="numeric" autoComplete="tel-national" required
                maxLength={TAMANHO_TELEFONE} placeholder="(31) 99999-1234" value={f.telefone}
                onChange={(e) => setF({ ...f, telefone: formatarTelefone(e.target.value) })} />
            </label>
            <label className="campo">
              Tipo sanguíneo
              <select value={f.tipoSanguineo} onChange={mudar("tipoSanguineo")}>
                {TIPOS_SANGUE.map((t) => <option key={t} value={t}>{t || "Não sei"}</option>)}
              </select>
            </label>
            <label className="campo">
              Alergias
              <input type="text" maxLength="200" placeholder="Ex.: Dipirona, frutos do mar" value={f.alergias} onChange={mudar("alergias")} />
              <small className="form-dados-ajuda">Separe por vírgula. Deixe em branco se não tiver.</small>
            </label>
            <label className="campo form-dados-largo">
              Endereço
              <input type="text" maxLength="160" placeholder="Rua, número, bairro e cidade" value={f.endereco} onChange={mudar("endereco")} />
            </label>
            <label className="campo form-dados-largo">
              Plano de saúde
              <input type="text" maxLength="80" placeholder="Ex.: Unimed, carteirinha 0000 0000" value={f.planoSaude} onChange={mudar("planoSaude")} />
            </label>
          </div>
        </div>
      </section>

      {erro && <p className="erro-form" role="alert">{erro}</p>}
      <div className="form-dados-botoes">
        <button type="submit" className="btn btn-primario" disabled={salvando}>
          <Icon name="check" />
          {salvando ? "Salvando…" : "Salvar dados"}
        </button>
      </div>
    </form>
  );
}
