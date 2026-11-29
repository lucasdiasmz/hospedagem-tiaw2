import { SetaLonga } from '@ds/Icones.jsx';

/* botão com a seta que anda sob o ponteiro */
export function BotaoSeta({ href, className = 'btn-primario', children }) {
  return (
    <a className={'btn ' + className} href={href}>
      {children}
      <SetaLonga className="seta" />
    </a>
  );
}
