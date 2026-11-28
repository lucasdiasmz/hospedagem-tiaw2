import assert from 'node:assert/strict';
import { after, beforeEach, test } from 'node:test';
import { criarApp } from '../src/app.js';
import { criarRepositorioMemoria } from '../src/repositorios/memoria.js';

/* Vínculo idoso–cuidador por código: idoso e cuidador só usam o app depois dele. */
process.env.AUTH_SECRET ||= 'segredo-de-teste-com-mais-de-32-caracteres';
let repo;
let servidor;
let base;

beforeEach(async () => {
  servidor?.close();
  repo = criarRepositorioMemoria();
  await repo.conectar();
  servidor = criarApp(repo).listen(0);
  await new Promise((ok) => servidor.once('listening', ok));
  base = `http://localhost:${servidor.address().port}/api`;
});

after(() => servidor?.close());

async function api(metodo, caminho, corpo, cookie) {
  const res = await fetch(base + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const novo = res.headers.get('set-cookie');
  return { status: res.status, cookie: novo && novo.split(';')[0], corpo: res.status === 204 ? null : await res.json() };
}

const SENHA = 'uma senha comprida';
const conta = (papel, email, extra) => api('POST', '/auth/cadastrar', {
  nome: 'Pessoa Teste', email, senha: SENHA, papel, consentimento: true, ...extra,
});
const novoIdoso = (email = 'idoso@exemplo.com') => conta('idoso', email, { idoso: { dataNascimento: '1950-01-01' } });
const novoCuidador = (email = 'cuidador@exemplo.com') => conta('cuidador', email, {
  cuidador: { experiencia: '1-3', servicos: ['companhia'], dias: ['seg'], inicio: '08:00', fim: '18:00' },
});

test('cuidador novo recebe um código fixo e fica travado até um idoso usar', async () => {
  const c = await novoCuidador();
  assert.equal(c.corpo.vinculado, false);
  const v = (await api('GET', '/vinculo', undefined, c.cookie)).corpo;
  assert.match(v.codigo, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.deepEqual(v.idosos, []);
  assert.deepEqual(v.dados, {
    nome: 'Pessoa Teste', telefone: '', experiencia: '1 a 3 anos', servicos: ['Companhia'], dias: ['seg'], inicio: '08:00', fim: '18:00',
  });
  assert.equal((await api('GET', '/vinculo', undefined, c.cookie)).corpo.codigo, v.codigo, 'o código não muda');
  assert.equal((await api('GET', '/usuarios/eu', undefined, c.cookie)).corpo.vinculado, false);
});

test('idoso usa o código: os dois ficam liberados e se veem', async () => {
  const c = await novoCuidador();
  const i = await novoIdoso();
  assert.equal(i.corpo.vinculado, false);
  assert.deepEqual((await api('GET', '/idosos', undefined, i.cookie)).corpo, []);

  const { codigo } = (await api('GET', '/vinculo', undefined, c.cookie)).corpo;
  const usou = await api('POST', '/vinculo', { codigo: codigo.toLowerCase().replace('-', ' ') }, i.cookie);
  assert.equal(usou.status, 201);
  assert.equal(usou.corpo.vinculado, true);
  assert.deepEqual(usou.corpo.cuidadores.map((x) => x.nome), ['Pessoa Teste']);

  const doIdoso = (await api('GET', '/idosos', undefined, i.cookie)).corpo;
  assert.equal(doIdoso.length, 1);
  const doCuidador = (await api('GET', '/vinculo', undefined, c.cookie)).corpo;
  assert.equal(doCuidador.vinculado, true);
  assert.deepEqual(doCuidador.idosos.map((x) => x.id), [doIdoso[0].id]);

  /* entrar de novo devolve a situação atual; usar o mesmo código de novo não duplica */
  assert.equal((await api('POST', '/auth/entrar', { email: 'cuidador@exemplo.com', senha: SENHA })).corpo.vinculado, true);
  assert.equal((await api('POST', '/vinculo', { codigo }, i.cookie)).status, 201);
  assert.equal((await repo.listar('vinculos', { idosoId: doIdoso[0].id })).length, 1);
});

test('o mesmo código serve para vários idosos', async () => {
  const c = await novoCuidador();
  const { codigo } = (await api('GET', '/vinculo', undefined, c.cookie)).corpo;
  for (const email of ['a@exemplo.com', 'b@exemplo.com']) {
    const i = await novoIdoso(email);
    assert.equal((await api('POST', '/vinculo', { codigo }, i.cookie)).status, 201);
  }
  assert.equal((await api('GET', '/vinculo', undefined, c.cookie)).corpo.idosos.length, 2);
});

test('código errado, e só o idoso usa código', async () => {
  const c = await novoCuidador();
  const i = await novoIdoso();
  assert.equal((await api('POST', '/vinculo', { codigo: 'AAAA-AAAA' }, i.cookie)).status, 400);
  assert.equal((await api('POST', '/vinculo', { codigo: 'curto' }, i.cookie)).status, 400);
  const { codigo } = (await api('GET', '/vinculo', undefined, c.cookie)).corpo;
  const familiar = await conta('cliente', 'familia@exemplo.com', {});
  assert.equal((await api('POST', '/vinculo', { codigo }, familiar.cookie)).status, 403);
  assert.equal((await api('POST', '/vinculo', { codigo }, c.cookie)).status, 403);
  assert.equal(familiar.corpo.vinculado, true, 'o familiar não tem trava');
});

test('sem sessão, a tela Vincular não responde', async () => {
  assert.equal((await api('GET', '/vinculo')).status, 401);
});
