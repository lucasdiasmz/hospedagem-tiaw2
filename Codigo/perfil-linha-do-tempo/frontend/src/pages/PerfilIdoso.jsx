import { useCallback, useEffect, useState } from "react";
import PerfilHeader from "../components/perfil/PerfilHeader.jsx";
import { Carteirinha, FolhaDia, FolhaSaude } from "../components/perfil/Ficha.jsx";
import FormDados from "../components/perfil/FormDados.jsx";
import ModalEditarPerfil from "../components/perfil/ModalEditarPerfil.jsx";
import Toast from "../components/Toast.jsx";
import { EstadoCarregando, EstadoErro, EstadoVazio } from "../components/Estado.jsx";
import { useIdosos } from "../hooks/useIdosos.js";
import { atualizarIdoso } from "../services/api.js";
import { usePermissoes } from "@ds/permissoes.js";
import { buscarIdosos } from "@ds/sessao.js";
import { reduzirFoto, trocarFoto } from "@ds/Retrato.jsx";
import "../styles/ficha.css";

function PerfilIdoso() {
  const { idosos, setIdosos, idosoAtual, setIdosoAtualId, carregando, erro, recarregar } = useIdosos();
  const [modalAberto, setModalAberto] = useState(false);
  /* só o familiar responsável edita o perfil; idoso e cuidador consultam */
  const { pode, perfil } = usePermissoes();
  const proprio = perfil === "idoso";
  const [toast, setToast] = useState(null);
  /* versão da foto de cada idoso (id do banco principal → fotoEm), da API do início */
  const [fotos, setFotos] = useState({});
  /* "ficha" (o que todos veem) ou "dados" (preencher sobre, contatos e dados pessoais) */
  const [aba, setAba] = useState(function () {
    /* o aviso do Início ("complete seus dados") abre direto em ?aba=dados */
    return new URLSearchParams(window.location.search).get("aba") === "dados" ? "dados" : "ficha";
  });

  useEffect(function () {
    buscarIdosos()
      .then(function (lista) {
        setFotos(Object.fromEntries(lista.map(function (i) {
          return [i.id, i.fotoEm || null];
        })));
      })
      .catch(function () {
        /* sem a lista, ficam as iniciais */
      });
  }, []);

  useEffect(function () {
    document.title = proprio ? "AcessaMob | Perfil" : "AcessaMob | Perfil do idoso";
  }, [proprio]);

  const handleFecharModal = useCallback(function () {
    setModalAberto(false);
  }, []);

  const handleFecharToast = useCallback(function () {
    setToast(null);
  }, []);

  if (carregando) {
    return (
      <div className="pagina">
        <EstadoCarregando texto="Carregando perfil..." />
      </div>
    );
  }

  if (erro) {
    return (
      <div className="pagina">
        <EstadoErro titulo="Não foi possível carregar os perfis" mensagem={erro} onTentarDeNovo={recarregar} />
      </div>
    );
  }

  if (!idosoAtual) {
    return (
      <div className="pagina">
        <EstadoVazio
          icone="users"
          titulo="Nenhuma pessoa vinculada ainda"
          texto="Cadastre a pessoa ou use um código de convite no Início."
        />
      </div>
    );
  }

  function handleTrocarIdoso(id) {
    setIdosoAtualId(id);
  }

  async function handleSalvar(dados) {
    const atualizado = {
      ...idosoAtual,
      nome: dados.nome,
      apelido: dados.apelido,
      dataNascimento: dados.dataNascimento,
      telefone: dados.telefone,
      tipoSanguineo: dados.tipoSanguineo,
      planoSaude: dados.planoSaude,
      endereco: dados.endereco,
      sobre: dados.sobre,
      observacoes: dados.observacoes,
      mobilidade: {
        ...idosoAtual.mobilidade,
        nivel: dados.nivel,
        descricao: dados.descricaoMobilidade
      }
    };

    const salvo = await atualizarIdoso(idosoAtual.id, atualizado);

    setIdosos(function (anteriores) {
      return anteriores.map(function (idoso) {
        if (idoso.id === salvo.id) {
          return salvo;
        } else {
          return idoso;
        }
      });
    });

    setModalAberto(false);
    setToast({ texto: "Perfil atualizado com sucesso!", id: Date.now() });
  }

  const idPrincipal = idosoAtual.idosoId;
  const fotoAtual = idPrincipal && fotos[idPrincipal] ? { id: idPrincipal, fotoEm: fotos[idPrincipal] } : null;
  /* a foto é trocada pelo familiar responsável e pelo próprio idoso */
  const podeFoto = Boolean(idPrincipal) && (pode("perfil.editar") || proprio);

  /* arquivo: a foto escolhida, ou null para tirar a foto */
  async function handleFoto(arquivo) {
    try {
      const dados = arquivo ? await reduzirFoto(arquivo) : null;
      const { fotoEm } = await trocarFoto(idPrincipal, dados);
      setFotos(function (atuais) {
        return { ...atuais, [idPrincipal]: fotoEm };
      });
      setToast({ texto: arquivo ? "Foto atualizada." : "Foto removida.", id: Date.now() });
    } catch (falha) {
      setToast({ texto: falha.message, tipo: "erro", id: Date.now() });
    }
  }

  /* o familiar e o próprio idoso preenchem os dados; o cuidador só consulta */
  const podePreencher = pode("perfil.editar") || proprio;

  async function handleSalvarDados(dados) {
    const salvo = await atualizarIdoso(idosoAtual.id, dados);
    setIdosos(function (anteriores) {
      return anteriores.map(function (idoso) {
        return idoso.id === salvo.id ? salvo : idoso;
      });
    });
    setAba("ficha");
    setToast({ texto: "Dados salvos. A família e o cuidador já veem as mudanças.", id: Date.now() });
  }

  let modal = null;
  if (modalAberto) {
    modal = (
      <ModalEditarPerfil
        idoso={idosoAtual}
        onSalvar={handleSalvar}
        onFechar={handleFecharModal}
      />
    );
  }

  return (
    <div className="pagina">
      <PerfilHeader idosos={idosos} idosoAtual={idosoAtual} onTrocarIdoso={handleTrocarIdoso} proprio={proprio} />

      <div className="ficha">
        <Carteirinha
          idoso={idosoAtual}
          foto={fotoAtual}
          onFoto={podeFoto ? handleFoto : null}
          onEditar={pode("perfil.editar") ? function () {
            setModalAberto(true);
          } : null}
        />
        {podePreencher && (
          <div className="segmentado ficha-abas" role="tablist" aria-label="Perfil">
            <button type="button" role="tab" aria-selected={aba === "ficha"} onClick={function () {
              setAba("ficha");
            }}>
              Ficha
            </button>
            <button type="button" role="tab" aria-selected={aba === "dados"} onClick={function () {
              setAba("dados");
            }}>
              {proprio ? "Meus dados" : "Preencher dados"}
            </button>
          </div>
        )}
        {aba === "dados" && podePreencher ? (
          <FormDados key={idosoAtual.id} idoso={idosoAtual} proprio={proprio} onSalvar={handleSalvarDados} />
        ) : (
          <div className="ficha-folhas">
            <FolhaSaude idoso={idosoAtual} />
            <FolhaDia idoso={idosoAtual} />
          </div>
        )}
      </div>

      {modal}
      <Toast toast={toast} onFechar={handleFecharToast} />
    </div>
  );
}

export default PerfilIdoso;
