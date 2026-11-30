import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Shell from "@ds/Shell.jsx";
import { Estado } from "@ds/Componentes.jsx";
import PerfilIdoso from "./pages/PerfilIdoso.jsx";
import LinhaDoTempo from "./pages/LinhaDoTempo.jsx";
import MinhaConta from "./pages/MinhaConta.jsx";

/* o item ativo do menu depende da rota: /perfil → Perfil do idoso; /linha-do-tempo → Linha do tempo;
   /conta → Meu perfil (familiar e cuidador; não fica no menu, abre pelo cartão com o nome) */
function Telas() {
  const { pathname } = useLocation();
  const tela = pathname.startsWith("/linha-do-tempo") ? "linha-do-tempo" : pathname.startsWith("/conta") ? "conta" : "perfis";

  return (
    /* Meu perfil abre mesmo sem vínculo: o cuidador novo descreve o trabalho antes de ter clientes */
    <Shell tela={tela} livre={tela === "conta"}>
      <Routes>
        <Route path="/" element={<Navigate to="/perfil" replace />} />
        <Route path="/perfil" element={<PerfilIdoso />} />
        <Route path="/linha-do-tempo" element={<LinhaDoTempo />} />
        <Route path="/conta" element={<MinhaConta />} />
        <Route path="*" element={<Estado titulo="Página não encontrada"><p>Confira o endereço ou use o menu.</p></Estado>} />
      </Routes>
    </Shell>
  );
}

function App() {
  return (
    /* no site único esta tela fica em /idoso/ (Codigo/build-unificado.mjs) */
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Telas />
    </BrowserRouter>
  );
}

export default App;
