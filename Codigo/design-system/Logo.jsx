import escura from './assets/logo-acessamob.png';
import clara from './assets/logo-acessamob-claro.png';

/* a logo verde-mata no tema claro e a versão menta no modo escuro (o CSS mostra uma das duas) */
export default function Logo({ tamanho = 44 }) {
  return (
    <>
      <img className="logo-tema-claro" src={escura} alt="" width={tamanho} height={tamanho} />
      <img className="logo-tema-escuro" src={clara} alt="" width={tamanho} height={tamanho} />
    </>
  );
}
