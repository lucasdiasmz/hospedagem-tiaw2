import { useCallback, useEffect, useState } from "react";
import PerfilHeader from "../components/perfil/PerfilHeader.jsx";
import { Carteirinha, FolhaDia, FolhaSaude } from "../components/perfil/Ficha.jsx";
import ModalEditarPerfil from "../components/perfil/ModalEditarPerfil.jsx";
import Toast from "../components/Toast.jsx";
import { EstadoCarregando, EstadoErro, EstadoVazio } from "../components/Estado.jsx";
import { useIdosos } from "../hooks/useIdosos.js";
import { atualizarIdoso } from "../services/api.js";
import { usePermissoes } from "@ds/permissoes.js";
import "../styles/ficha.css";

function PerfilIdoso() {
  const { idosos, setIdosos, idosoAtual, setIdosoAtualId, carregando, erro, recarregar } = useIdosos();
  const [modalAberto, setModalAberto] = useState(false);
  /* só o familiar responsável edita o perfil; idoso e cuidador consultam */
  const { pode } = usePermissoes();
  const [toast, setToast] = useState(null);

  useEffect(function () {
    document.title = "AcessaMob | Perfil do idoso";
  }, []);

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
      <PerfilHeader idosos={idosos} idosoAtual={idosoAtual} onTrocarIdoso={handleTrocarIdoso} />

      <div className="ficha">
        <Carteirinha
          idoso={idosoAtual}
          onEditar={pode("perfil.editar") ? function () {
            setModalAberto(true);
          } : null}
        />
        <div className="ficha-folhas">
          <FolhaSaude idoso={idosoAtual} />
          <FolhaDia idoso={idosoAtual} />
        </div>
      </div>

      {modal}
      <Toast toast={toast} onFechar={handleFecharToast} />
    </div>
  );
}

export default PerfilIdoso;
