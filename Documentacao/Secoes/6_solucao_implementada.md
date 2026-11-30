[⬅ Voltar ao índice](../README.md)

# Solução Implementada

Esta seção apresenta os detalhes da solução criada no projeto.

## Vídeo do Projeto

O vídeo de divulgação apresenta o problema, a solução e uma demonstração do site.

🎬 [Vídeo de divulgação do AcessaMob (MP4, 3min43s)](../../Divulgacao/Video/video-acessamob.mp4)

## Acesso à Aplicação

A aplicação está publicada na Vercel: [https://acessamob.vercel.app](https://acessamob.vercel.app)

## Telas da Aplicação

Tela **Hoje** (início) do perfil familiar, na versão publicada:

<img src="../images/tela-hoje-app.png" alt="Tela Hoje do AcessaMob" width="320">

As demais telas do site estão representadas nos [wireframes do Product Design](3_product_design.md#wireframes).

## Arquitetura da Solução

O AcessaMob foi desenvolvido como um conjunto de módulos independentes, um para cada tela. Cada módulo possui um front-end em React + Vite e uma API própria em Node.js. Os módulos se ligam por um menu lateral comum, e todas as APIs usam o mesmo banco de dados MongoDB (`acessamob`).

| Módulo                           | Front-end                                   | API                                    |
| -------------------------------- | ------------------------------------------- | -------------------------------------- |
| Boas-vindas e cadastro inicial   | `Codigo/acessamob/`                         | —                                      |
| Início (cuidados do dia)         | `Codigo/homepage/`                          | `Codigo/homepage/server/`              |
| Agenda                           | `Codigo/agenda/`                            | `Codigo/agenda/server/`                |
| Cadastro de medicamentos         | `Codigo/cadastro-medicamentos/`             | `Codigo/api-medicamentos/`             |
| Medicamentos (lista do dia)      | `Codigo/apresentacao-medicamentos/`         | `servidor.js` na mesma pasta           |
| Tarefas da rede de apoio         | `Codigo/tarefas-rede-apoio/`                | `Codigo/api-tarefas-rede/`             |
| Cuidadores                       | `Codigo/perfil-cuidador/`                   | `servidor.js` na mesma pasta           |
| Perfil do idoso e Linha do tempo | `Codigo/Guilherme/frontend/`                | `Codigo/Guilherme/backend/`            |

As instruções para executar cada módulo estão no [README da pasta Codigo](../../Codigo/README.md).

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
| **CORS nas APIs**              | cors                      | [https://www.npmjs.com/package/cors](https://www.npmjs.com/package/cors) |
| **Variáveis de ambiente**      | dotenv                    | [https://www.npmjs.com/package/dotenv](https://www.npmjs.com/package/dotenv) |
| **Banco em memória (testes)**  | mongodb-memory-server     | [https://www.npmjs.com/package/mongodb-memory-server](https://www.npmjs.com/package/mongodb-memory-server) |
| **Hospedagem**                 | Vercel                    | [https://vercel.com/](https://vercel.com/)                           |
| **Protótipo da agenda**        | Next.js                   | [https://nextjs.org/](https://nextjs.org/)                           |

---

[⬅ Anterior: Metodologia](5_metodologia.md) | [⬅ Voltar ao índice](../README.md) | [Próximo: Referências Bibliográficas ➡](7_referencias.md)
