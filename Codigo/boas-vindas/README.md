# AcessaMob — Boas-vindas

Entrada do sistema, em React + Vite: login, cadastro em 3 passos, tela Vincular e escolha de quem cuidar.
Não tem API própria: usa a do Início (`inicio/server`), na porta 3001. O visual vem do design system
comum (`Codigo/design-system/`).

```bash
npm install
npm run dev        # http://localhost:5180 (o Vite repassa /api para a porta 3001)
```

## O que a tela faz

- **Entrar:** e-mail e senha. A conta fica no servidor; neste aparelho ficam só o nome, o perfil e as
  preferências de acessibilidade (letra maior e modo escuro), que valem em todas as telas.
- **Criar conta**, em 3 passos: (1) quem vai usar — idoso, familiar ou cuidador; (2) seus dados — nome,
  celular, e-mail e senha; (3) depende do perfil: o idoso informa o apoio que usa para se locomover e
  recebe o código dele; o familiar cadastra a pessoa cuidada, usa o código do idoso ou deixa para
  depois; o cuidador informa experiência, serviços, dias e horários.
- **Vincular** (`?vincular=1`): o idoso vê o código fixo dele; o familiar e o cuidador digitam o código
  do idoso e passam a acompanhar a pessoa.
- **Quem você vai cuidar agora?** (`?escolher=1`): depois de entrar, o cuidador escolhe a pessoa; a
  escolha vale em todas as telas.

A página inicial abre direto no cadastro com `?criar=1` ou `?perfil=cuidador`. O link de convite traz
`?convite=ABCD-EFGH&perfil=cliente`, com o código já preenchido.

## Estrutura

```
src/
├── App.jsx           # login, cadastro em 3 passos e escolha da tela pelo endereço
├── Entrar.jsx        # formulário de login
├── Passo3.jsx        # o terceiro passo do cadastro, um para cada perfil
├── Vincular.jsx      # tela Vincular (código do idoso)
├── Escolher.jsx      # "Quem você vai cuidar agora?"
├── componentes.jsx   # campos, senha e barra de passos
├── validacao.js      # validação e montagem do cadastro
├── boas-vindas.css, vincular.css
└── main.jsx
```
