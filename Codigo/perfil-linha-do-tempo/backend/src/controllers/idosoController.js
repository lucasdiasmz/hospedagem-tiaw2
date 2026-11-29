import mongoose from "mongoose";
import Idoso from "../models/Idoso.js";
import { completar, perfisDoUsuario, podeVerPerfil } from "../services/acessoPerfil.js";

const EDITAVEIS = [
  "nome", "apelido", "dataNascimento", "sexo", "tipoSanguineo", "telefone", "endereco", "planoSaude",
  "mobilidade", "condicoes", "alergias", "rotina", "contatos", "sobre", "observacoes"
];

/* o que o próprio idoso preenche na aba "Meus dados" do Perfil */
const DO_PROPRIO_IDOSO = [
  "sexo", "telefone", "tipoSanguineo", "alergias", "endereco", "planoSaude", "contatos", "sobre", "observacoes"
];

/* telefone com DDD: 10 ou 11 números */
const telefoneValido = (t) => /^\d{10,11}$/.test(String(t).replace(/\D/g, ""));

/* idoso de outra família responde 404, como se não existisse */
export async function carregarIdoso(req, res, next, id) {
  try {
    const idoso = mongoose.Types.ObjectId.isValid(id) ? await Idoso.findById(id) : null;
    if (!(await podeVerPerfil(req.usuario, idoso))) {
      return res.status(404).json({ mensagem: "Idoso não encontrado" });
    }
    req.idoso = idoso;
    return next();
  } catch (erro) {
    return next(erro);
  }
}

export async function listarIdosos(req, res, next) {
  try {
    const perfis = await perfisDoUsuario(req.usuario);
    const completos = await Promise.all(perfis.map(completar));
    completos.sort(function (a, b) {
      return a.nome.localeCompare(b.nome);
    });
    res.json(completos);
  } catch (erro) {
    next(erro);
  }
}

export async function buscarIdoso(req, res, next) {
  try {
    res.json(await completar(req.idoso));
  } catch (erro) {
    next(erro);
  }
}

export async function atualizarIdoso(req, res, next) {
  try {
    const corpo = req.body || {};
    if (corpo.telefone !== undefined && corpo.telefone !== "" && !telefoneValido(corpo.telefone)) {
      return res.status(400).json({ mensagem: "Confira o telefone, com DDD." });
    }
    if (req.papel === "idoso" && corpo.telefone !== undefined && !telefoneValido(corpo.telefone)) {
      return res.status(400).json({ mensagem: "Informe o seu telefone, com DDD." });
    }
    if (Array.isArray(corpo.contatos) && corpo.contatos.some((c) => !telefoneValido(c?.telefone))) {
      return res.status(400).json({ mensagem: "Confira o telefone dos contatos, com DDD." });
    }
    const campos = req.papel === "idoso" ? DO_PROPRIO_IDOSO : EDITAVEIS;
    campos.forEach(function (campo) {
      if (req.body[campo] !== undefined) {
        req.idoso.set(campo, req.body[campo]);
      }
    });
    await req.idoso.save();
    res.json(await completar(req.idoso));
  } catch (erro) {
    next(erro);
  }
}
