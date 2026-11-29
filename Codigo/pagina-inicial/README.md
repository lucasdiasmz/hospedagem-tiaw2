# Página inicial

A porta de entrada pública do AcessaMob (raiz do site): apresenta o sistema e leva para o login ou o
cadastro, em `boas-vindas/`. Não usa API.

```
npm install
npm run dev        # http://localhost:5181
```

- `src/secoes/`: uma seção por arquivo, na ordem da página.
- `src/conteudo.js`: os textos, o dia de exemplo e o que cada perfil faz. Não há número de clientes nem
  depoimento, porque o projeto ainda não tem esses dados.
- `src/imagens/`: telas reais do sistema com dados de exemplo (`tela-*`). As fotos ficam em
  `design-system/assets`, porque outras telas também usam.
- Cores, fontes e formas vêm do `design-system/`.

Fotos: Muhammad Hicham (`hero-cuidador.webp`, fundo recortado e crachá desfocado) e Centre for Ageing
Better (`ilustracoes/familia.webp`), no Unsplash, com a licença gratuita do site.
