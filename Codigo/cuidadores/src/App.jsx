import Lista from './Lista.jsx';
import Perfil from './Perfil.jsx';
import Mensagens from './Mensagens.jsx';

/* index.html → busca de cuidadores; perfil.html?id=cui-1 → perfil completo;
   mensagens.html → Solicitações de mensagem (cuidador) ou Mensagens (família) */
export default function App() {
    if (/mensagens(\.html)?$/.test(window.location.pathname)) return <Mensagens />;
    const id = new URLSearchParams(window.location.search).get('id');
    return id ? <Perfil id={id} /> : <Lista />;
}
