/* Foto de perfil do idoso, onde aparece o ícone dele (menu, escolha de quem cuidar, perfil, rede).
   foto: { id, fotoEm } (o idoso e a versão da foto) ou null: sem foto, ficam as iniciais.
   A imagem vem da API do início: GET /api/idosos/:id/foto?v=fotoEm (fica em cache no navegador). */
import { useState } from 'react';
import { urlApi } from './navegacao.js';
import { pedir, salvarFotoDaConta, salvarFotoDoUsuario } from './sessao.js';

/* foto: { id, fotoEm } de um idoso ou { usuarioId, fotoEm } de uma conta (familiar ou cuidador) */
export function urlFoto(foto) {
  if (!foto?.fotoEm) return null;
  if (foto.url) return foto.url + '?v=' + encodeURIComponent(foto.fotoEm);
  const v = '/foto?v=' + encodeURIComponent(foto.fotoEm);
  if (foto.usuarioId) return urlApi('inicio') + '/api/usuarios/' + foto.usuarioId + v;
  return foto.id ? urlApi('inicio') + '/api/idosos/' + foto.id + v : null;
}

/* foto do idoso a partir do documento dele ({ id, fotoEm, ... }) */
export const fotoDoIdoso = (idoso) => (idoso?.fotoEm ? { id: idoso.id, fotoEm: idoso.fotoEm } : null);

const iniciaisDe = (nome = '', letras = 2) => nome.trim().split(/\s+/).filter(Boolean).slice(0, letras)
  .map((p) => p[0]).join('').toUpperCase();

/* <Retrato nome="Vera Lúcia" foto={...} className="avatar" />: as iniciais se não houver foto
   (ou se a imagem não carregar) */
export default function Retrato({ nome, foto, className = '', letras = 2, ...resto }) {
  const [falhou, setFalhou] = useState(false);
  const url = !falhou && urlFoto(foto);
  return (
    <span className={className + (url ? ' retrato--foto' : '')} aria-hidden="true" {...resto}>
      {url ? <img src={url} alt="" onError={() => setFalhou(true)} /> : iniciaisDe(nome, letras)}
    </span>
  );
}

/* reduz a foto escolhida para um quadrado de até 256 px em JPEG, pequena o bastante para a API (50 KB) */
export function reduzirFoto(arquivo) {
  return new Promise((ok, falha) => {
    if (!arquivo?.type?.startsWith('image/')) {
      falha(new Error('Escolha um arquivo de imagem (JPG ou PNG).'));
      return;
    }
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const lado = Math.min(img.width, img.height);
      const tela = document.createElement('canvas');
      for (const tamanho of [256, 200, 160]) {
        tela.width = tela.height = Math.min(tamanho, lado);
        /* recorte quadrado do centro */
        tela.getContext('2d').drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, tela.width, tela.height);
        for (const qualidade of [0.85, 0.7, 0.55]) {
          const dados = tela.toDataURL('image/jpeg', qualidade);
          if (dados.length <= 45000) {
            ok(dados);
            return;
          }
        }
      }
      falha(new Error('Não foi possível reduzir esta foto. Tente outra.'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      falha(new Error('Não foi possível abrir esta imagem. Tente outra.'));
    };
    img.src = url;
  });
}

async function chamarFoto(caminho, opcoes) {
  let resposta;
  try {
    resposta = await pedir(urlApi('inicio') + caminho, opcoes);
  } catch {
    throw new Error('Sem conexão com o servidor. Confira a internet e tente de novo.');
  }
  if (resposta.status === 204) return { fotoEm: null };
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(corpo.erro || 'Não foi possível salvar a foto.');
  return corpo;
}

/* envia (dataUrl) ou tira (null) a foto; devolve { fotoEm } e atualiza o menu se a foto é da própria conta */
const enviar = (caminho, dataUrl) => (dataUrl
  ? chamarFoto(caminho, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ foto: dataUrl }) })
  : chamarFoto(caminho, { method: 'DELETE' }));

export async function trocarFoto(idosoId, dataUrl) {
  const corpo = await enviar('/api/idosos/' + idosoId + '/foto', dataUrl);
  salvarFotoDaConta(idosoId, corpo.fotoEm);
  return corpo;
}

/* foto da própria conta (familiar e cuidador): tela Meu perfil */
export async function trocarFotoDaConta(dataUrl) {
  const corpo = await enviar('/api/usuarios/eu/foto', dataUrl);
  salvarFotoDoUsuario(corpo.fotoEm);
  return corpo;
}
