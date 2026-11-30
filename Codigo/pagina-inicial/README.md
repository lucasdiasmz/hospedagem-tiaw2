# Página inicial

A porta de entrada pública do AcessaMob (raiz do site): apresenta o sistema e leva para o login ou o
cadastro, em `boas-vindas/`. Não usa API.

```
npm install
npm run dev        # http://localhost:5181
```

- `src/secoes/`: uma seção por arquivo, na ordem da página.
- `src/conteudo.js`: os textos. Os números da faixa são fatos do sistema (perfis, telas, ajustes de
  leitura); não há número de clientes nem depoimento, porque o projeto ainda não tem esses dados.
- `src/imagens/`: telas reais do sistema com dados de exemplo (`tela-*`) e o celular renderizado
  para o topo (`celular.webp`).
- `design-system/assets/`: a foto do topo (`hero-cuidador.webp`, que a tela de boas-vindas também
  usa) e, em `ilustracoes/`, os objetos 3D dos recursos e a foto da seção "Sobre" (`familia.webp`),
  compartilhados com as telas por `design-system/ilustracoes.js`.
- Cores, fontes e formas vêm do `design-system/`.

Fotos: Muhammad Hicham (`hero-cuidador.webp`, fundo recortado e crachá desfocado) e Centre for Ageing
Better (`ilustracoes/familia.webp`), no Unsplash, com a licença gratuita do site.
