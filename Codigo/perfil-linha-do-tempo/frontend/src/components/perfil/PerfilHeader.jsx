import SeletorIdoso from "../SeletorIdoso.jsx";

function PerfilHeader({ idosos, idosoAtual, onTrocarIdoso, proprio = false }) {
  return (
    <div className="page-head">
      <div>
        <h1>{proprio ? "Perfil" : "Perfil do idoso"}</h1>
        <p className="subtitle">
          {proprio ? "Os seus dados de saúde e contatos, como a família e a equipe veem." : "O que a família e a equipe precisam saber, numa página só."}
        </p>
      </div>
      <SeletorIdoso idosos={idosos} idosoAtualId={idosoAtual.id} onTrocar={onTrocarIdoso} />
    </div>
  );
}

export default PerfilHeader;
