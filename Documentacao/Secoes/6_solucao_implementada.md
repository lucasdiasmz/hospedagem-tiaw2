[⬅ Voltar ao índice](../README.md)

# Solução Implementada

Esta seção apresenta os detalhes da solução criada no projeto.

## Vídeo do Projeto

O vídeo de divulgação apresenta o problema, a solução e uma demonstração do site.

🎬 [Vídeo de divulgação do AcessaMob (MP4, 3min43s)](../../Divulgacao/Video/video-acessamob.mp4)

## Acesso à Aplicação

A aplicação está publicada na Vercel: [https://acessamob.vercel.app](https://acessamob.vercel.app)

## Telas da Aplicação

Telas da versão publicada no celular, com dados de exemplo (perfil familiar):

| Início | Agenda | Medicamentos | Tarefas | Cuidadores |
| :----: | :----: | :----------: | :-----: | :--------: |
| <img src="../../Codigo/pagina-inicial/src/imagens/tela-inicio.webp" alt="Tela Início" width="170"> | <img src="../../Codigo/pagina-inicial/src/imagens/tela-agenda.webp" alt="Tela Agenda" width="170"> | <img src="../../Codigo/pagina-inicial/src/imagens/tela-remedios.webp" alt="Tela Medicamentos" width="170"> | <img src="../../Codigo/pagina-inicial/src/imagens/tela-tarefas.webp" alt="Tela Tarefas" width="170"> | <img src="../../Codigo/pagina-inicial/src/imagens/tela-cuidadores.webp" alt="Tela Cuidadores" width="170"> |

A estrutura de todas as telas está nos [wireframes do Product Design](3_product_design.md#wireframes). A tela **Hoje** do protótipo da Etapa 2, que deu origem ao Início, continua em [tela-hoje-app.png](../images/tela-hoje-app.png).

## Arquitetura da Solução

O AcessaMob foi desenvolvido como um conjunto de módulos, um para cada tela. Cada módulo tem um front-end em React + Vite e, quando precisa, uma API própria em Node.js. O visual, o menu e a navegação são comuns e ficam em `Codigo/design-system/`. O login é um cookie assinado que todas as APIs conferem com o código de `Codigo/auth/`, e todas usam o mesmo banco MongoDB (`acessamob`).

| Módulo                           | Front-end                                   | API                                          |
| -------------------------------- | ------------------------------------------- | -------------------------------------------- |
| Página inicial pública           | `Codigo/pagina-inicial/`                    | —                                            |
| Boas-vindas, login e cadastro    | `Codigo/boas-vindas/`                       | a do Início                                  |
| Início (cuidados do dia)         | `Codigo/inicio/`                            | `Codigo/inicio/server/`                      |
| Agenda                           | `Codigo/agenda/`                            | `Codigo/agenda/server/`                      |
| Cadastro de medicamentos         | `Codigo/cadastro-medicamentos/`             | `Codigo/cadastro-medicamentos/server/`       |
| Medicamentos (lista do dia)      | `Codigo/medicamentos/`                      | `servidor.js` na mesma pasta                 |
| Tarefas da rede de apoio         | `Codigo/tarefas/`                           | `Codigo/tarefas/server/`                     |
| Cuidadores e mensagens           | `Codigo/cuidadores/`                        | `servidor.js` na mesma pasta                 |
| Perfil do idoso e Linha do tempo | `Codigo/perfil-linha-do-tempo/frontend/`    | `Codigo/perfil-linha-do-tempo/backend/` (a Linha do tempo lê a API do Início) |

Na versão publicada, as telas formam um site único na Vercel (`Codigo/build-unificado.mjs`) e as sete APIs rodam num processo só no Render (`Codigo/servidor-unico/`). As instruções para executar cada módulo estão no [README da pasta Codigo](../../Codigo/README.md), e as de publicação, em [HOSPEDAGEM.md](../../Codigo/HOSPEDAGEM.md).

## Módulos e APIs

Esta seção apresenta os módulos e APIs utilizados na solução.

| Propósito                      | Plataforma                | Link                                                                 |
| :----------------------------- | :------------------------ | :------------------------------------------------------------------- |
| **Interface (front-end)**      | React                     | [https://react.dev/](https://react.dev/)                             |
| **Build e servidor de dev**    | Vite                      | [https://vite.dev/](https://vite.dev/)                               |
| **Rotas no front-end**         | React Router              | [https://reactrouter.com/](https://reactrouter.com/)                 |
| **Back-end**                   | Node.js                   | [https://nodejs.org/](https://nodejs.org/)                           |
| **APIs REST**                  | Express                   | [https://expressjs.com/](https://expressjs.com/)                     |
| **Banco de dados**             | MongoDB / MongoDB Atlas   | [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)       |
| **Acesso ao banco**            | Mongoose / MongoDB Driver | [https://mongoosejs.com/](https://mongoosejs.com/)                   |
| **Variáveis de ambiente**      | dotenv                    | [https://www.npmjs.com/package/dotenv](https://www.npmjs.com/package/dotenv) |
| **Banco em memória (demonstração)** | mongodb-memory-server | [https://www.npmjs.com/package/mongodb-memory-server](https://www.npmjs.com/package/mongodb-memory-server) |
| **Hospedagem do site**         | Vercel                    | [https://vercel.com/](https://vercel.com/)                           |
| **Hospedagem das APIs**        | Render                    | [https://render.com/](https://render.com/)                           |
| **Protótipo da agenda**        | Next.js                   | [https://nextjs.org/](https://nextjs.org/)                           |

---

[⬅ Anterior: Metodologia](5_metodologia.md) | [⬅ Voltar ao índice](../README.md) | [Próximo: Referências Bibliográficas ➡](7_referencias.md)
