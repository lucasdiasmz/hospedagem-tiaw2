# AcessaMob

> Mais cuidado, todos os dias.

* 🌐 **Site publicado:** [acessamob.vercel.app](https://acessamob.vercel.app)
* 🎬 **Vídeo de divulgação:** [`Divulgacao/Video/video-acessamob.mp4`](Divulgacao/Video/video-acessamob.mp4)
* 📊 **Apresentação final:** [`Divulgacao/Apresentacao/apresentacao-final.pdf`](Divulgacao/Apresentacao/apresentacao-final.pdf)

## 📌 Sobre o projeto

O **AcessaMob** é uma plataforma web que conecta pessoas que precisam de cuidados, seus familiares e cuidadores profissionais. Ela organiza a rotina de cuidado do idoso (remédios, agenda, tarefas da família e um diário do dia) e ajuda a família a encontrar cuidadores confiáveis, com avaliações de outras famílias.

O sistema foi pensado para três perfis, que usam as mesmas telas com permissões diferentes:

* **Familiar responsável:** organiza a rotina, divide tarefas e procura cuidadores;
* **Cuidador(a):** registra doses, anotações e o que foi feito durante o turno;
* **Idoso ou pessoa com mobilidade reduzida:** vê o próximo cuidado, registra a dose e pede ajuda, numa versão simplificada.

O uso principal é no celular, por isso as telas são *mobile-first*, com alvos de toque grandes, opção de letra maior e modo escuro.

## 🎯 Objetivo

Desenvolver uma solução digital que facilite a conexão entre pessoas que necessitam de cuidados, seus familiares e cuidadores, permitindo encontrar profissionais de acordo com suas necessidades e melhorar a organização dos serviços e da rotina de cuidado.

## ⚙️ Funcionalidades

* Página inicial pública que apresenta o sistema;
* Cadastro e login dos três perfis (idoso, familiar e cuidador), com preferências de acessibilidade;
* Vínculo à rede do idoso pelo código dele ou por convite de uso único;
* Início com os cuidados do dia;
* Agenda de consultas, exames, visitas e remédios (semana e mês);
* Cadastro de medicamentos e lista de doses do dia, com doses adiadas;
* Tarefas da rede de apoio, com lista de compras;
* Linha do tempo (diário de cuidado) com o que foi feito em cada dia;
* Perfil do idoso;
* Busca e filtragem de cuidadores, perfil profissional, solicitação de atendimento e avaliação;
* Mensagens entre a família e o cuidador.

## 🛠️ Tecnologias

* **Front-end:** React + Vite, com um design system próprio ([`Codigo/design-system/`](Codigo/design-system/README.md))
* **Back-end:** Node.js + Express (7 APIs, que em produção rodam num servidor único)
* **Banco de dados:** MongoDB Atlas, com Mongoose
* **Login:** cookie `HttpOnly` assinado, conferido por todas as APIs
* **Hospedagem:** Vercel (site) e Render (APIs)
* **Protótipo:** Figma

## 📁 Estrutura do repositório

* [`Codigo/`](Codigo/README.md): código-fonte, com uma pasta por tela e instruções para rodar tudo;
* [`Documentacao/`](Documentacao/README.md): documentação completa do projeto;
* [`Artefatos/`](Artefatos/README.md): lista dos artefatos produzidos;
* [`Divulgacao/`](Divulgacao/): apresentação e vídeo do projeto;
* [`Prototipo-AcessaMob/`](Prototipo-AcessaMob/README.md): protótipo antigo da agenda em Next.js (fora da navegação);
* [`PRODUCT.md`](PRODUCT.md) e [`DESIGN.md`](DESIGN.md): público, propósito e decisões de visual;
* `vercel.json` e `render.yaml`: configuração da hospedagem.

## ▶️ Como rodar

Para rodar no computador, você precisa de Node.js 22.12 ou mais recente e de um MongoDB (local ou Atlas). Cada tela é um módulo React + Vite com a sua própria API, e cada um roda numa porta fixa. O passo a passo, com a tabela de comandos de cada módulo, está em [`Codigo/README.md`](Codigo/README.md#como-rodar-tudo).

Para publicar o banco, as APIs e o site, siga [`Codigo/HOSPEDAGEM.md`](Codigo/HOSPEDAGEM.md). O site é montado num só pacote por `node Codigo/build-unificado.mjs`, e as APIs rodam juntas em [`Codigo/servidor-unico/`](Codigo/servidor-unico/).

## 👥 Alunos integrantes da equipe

* Daniell Oliveira Cardoso de Sá
* Guilherme Ferreira Valadares
* Guilherme Gonçalves Meireles
* Lucas Dias Melo
* Matheus Campos Pereira
* Thiago Guerra de Araujo

## 👨‍🏫 Professores responsáveis

* Cleiton Silva Tavares
* Rafael Henriques Nogueira Diniz
* Rommel Vieira Carneiro

## 🏫 Instituição

Pontifícia Universidade Católica de Minas Gerais – PUC Minas

**Curso:** Engenharia de Software
**Disciplina:** Trabalho Interdisciplinar
**Período:** 2026/2
