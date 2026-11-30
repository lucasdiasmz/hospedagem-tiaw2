import assert from 'node:assert/strict';
import { after, beforeEach, test } from 'node:test';
import { criarApp } from '../src/app.js';
import { criarRepositorioMemoria } from '../src/repositorios/memoria.js';

/* Vínculo pelo código do idoso: o idoso só usa o app depois que um familiar ou um cuidador usou o código. */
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
const conta = (papel, email, extra, nome = 'Pessoa Teste') => api('POST', '/auth/cadastrar', {
  nome, email, senha: SENHA, papel, consentimento: true, ...extra,
});
const novoIdoso = (email = 'idoso@exemplo.com') => conta('idoso', email, { idoso: { dataNascimento: '1950-01-01' } }, 'Vera Idosa');
const novoCuidador = (email = 'cuidador@exemplo.com') => conta('cuidador', email, {
  cuidador: { experiencia: '1-3', servicos: ['companhia'], dias: ['seg'], inicio: '08:00', fim: '18:00' },
}, 'Caio Cuidador');
const novoFamiliar = (email = 'familia@exemplo.com', extra = {}) => conta('cliente', email, extra, 'Fábio Familiar');
const codigoDe = async (cookie) => (await api('GET', '/vinculo', undefined, cookie)).corpo.codigo;

test('idoso novo recebe um código fixo e fica travado até alguém usar', async () => {
  const i = await novoIdoso();
  assert.equal(i.corpo.vinculado, false);
  const v = (await api('GET', '/vinculo', undefined, i.cookie)).corpo;
  assert.match(v.codigo, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.deepEqual(v.rede, []);
  assert.equal(await codigoDe(i.cookie), v.codigo, 'o código não muda');
  assert.deepEqual((await api('GET', '/idosos', undefined, i.cookie)).corpo, []);
  assert.equal((await api('GET', '/usuarios/eu', undefined, i.cookie)).corpo.vinculado, false);
});

test('cuidador usa o código: os dois ficam liberados e se veem', async () => {
  const i = await novoIdoso();
  const c = await novoCuidador();
  assert.equal(c.corpo.vinculado, false);

  const codigo = await codigoDe(i.cookie);
  const usou = await api('POST', '/vinculo', { codigo: codigo.toLowerCase().replace('-', ' ') }, c.cookie);
  assert.equal(usou.status, 201);
  assert.equal(usou.corpo.vinculado, true);
  assert.equal(usou.corpo.idosoNovo.nome, 'Vera Idosa');

  const doIdoso = (await api('GET', '/idosos', undefined, i.cookie)).corpo;
  assert.equal(doIdoso.length, 1);
  assert.deepEqual(usou.corpo.idosos.map((x) => x.id), [doIdoso[0].id]);
  const rede = (await api('GET', '/vinculo', undefined, i.cookie)).corpo;
  assert.equal(rede.vinculado, true);
  assert.deepEqual(rede.rede.map((m) => m.nome), ['Caio Cuidador']);

  /* entrar de novo devolve a situação atual; usar o mesmo código de novo não duplica */
  assert.equal((await api('POST', '/auth/entrar', { email: 'idoso@exemplo.com', senha: SENHA })).corpo.vinculado, true);
  assert.equal((await api('POST', '/vinculo', { codigo }, c.cookie)).status, 201);
  assert.equal((await repo.listar('vinculos', { idosoId: doIdoso[0].id })).length, 1);
});

test('familiar usa o código, pela tela Vincular ou já no cadastro', async () => {
  const i = await novoIdoso();
  const codigo = await codigoDe(i.cookie);

  const f = await novoFamiliar();
  assert.equal(f.corpo.vinculado, false, 'familiar sem idoso vai para a tela Vincular');
  const usou = await api('POST', '/vinculo', { codigo }, f.cookie);
  assert.equal(usou.status, 201);
  assert.equal((await api('GET', '/vinculo', undefined, i.cookie)).corpo.vinculado, true);
  assert.deepEqual((await api('GET', '/vinculo', undefined, i.cookie)).corpo.rede.map((m) => m.papel), ['Familiar']);

  const outro = await novoFamiliar('outra@exemplo.com', { convite: codigo });
  assert.equal(outro.status, 201);
  assert.equal(outro.corpo.vinculado, true);
});

test('o mesmo código serve para várias pessoas, e cada uma acompanha vários idosos', async () => {
  const c = await novoCuidador();
  for (const email of ['a@exemplo.com', 'b@exemplo.com']) {
    const i = await novoIdoso(email);
    assert.equal((await api('POST', '/vinculo', { codigo: await codigoDe(i.cookie) }, c.cookie)).status, 201);
  }
  assert.equal((await api('GET', '/vinculo', undefined, c.cookie)).corpo.idosos.length, 2);
});

test('código errado, e o idoso não usa código', async () => {
  const i = await novoIdoso();
  const c = await novoCuidador();
  assert.equal((await api('POST', '/vinculo', { codigo: 'AAAA-AAAA' }, c.cookie)).status, 400);
  assert.equal((await api('POST', '/vinculo', { codigo: 'curto' }, c.cookie)).status, 400);
  assert.equal((await api('POST', '/vinculo', { codigo: await codigoDe(i.cookie) }, i.cookie)).status, 403);
});

test('sem sessão, a tela Vincular não responde', async () => {
  assert.equal((await api('GET', '/vinculo')).status, 401);
});

test('foto do idoso: o próprio idoso envia, a rede vê, e o cuidador não troca', async () => {
  const i = await novoIdoso();
  const c = await novoCuidador();
  await api('POST', '/vinculo', { codigo: await codigoDe(i.cookie) }, c.cookie);
  const [idoso] = (await api('GET', '/idosos', undefined, i.cookie)).corpo;
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

  assert.equal((await api('PUT', `/idosos/${idoso.id}/foto`, { foto: 'nao e foto' }, i.cookie)).status, 400);
  assert.equal((await api('PUT', `/idosos/${idoso.id}/foto`, { foto: png }, c.cookie)).status, 403);
  const salva = await api('PUT', `/idosos/${idoso.id}/foto`, { foto: png }, i.cookie);
  assert.equal(salva.status, 200);
  assert.ok(salva.corpo.fotoEm);

  const res = await fetch(`${base}/idosos/${idoso.id}/foto?v=1`, { headers: { Cookie: c.cookie } });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/png');
  assert.equal((await api('GET', '/usuarios/eu', undefined, i.cookie)).corpo.fotoIdoso.fotoEm, salva.corpo.fotoEm);
  const rede = (await api('GET', `/idosos/${idoso.id}/rede`, undefined, c.cookie)).corpo;
  assert.equal(rede.find((m) => m.tipo === 'idoso').foto.fotoEm, salva.corpo.fotoEm);

  assert.equal((await api('DELETE', `/idosos/${idoso.id}/foto`, undefined, i.cookie)).status, 204);
  assert.equal((await fetch(`${base}/idosos/${idoso.id}/foto`, { headers: { Cookie: c.cookie } })).status, 404);
});

test('meu perfil: cuidador muda nome, telefone e foto; a rede vê a foto, um estranho não', async () => {
  const i = await novoIdoso();
  const c = await novoCuidador();
  await api('POST', '/vinculo', { codigo: await codigoDe(i.cookie) }, c.cookie);
  const estranho = await novoCuidador('estranho@exemplo.com');
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

  assert.equal((await api('PATCH', '/usuarios/eu', { telefone: '123' }, c.cookie)).status, 400);
  const mudou = await api('PATCH', '/usuarios/eu', { nome: 'Caio Martins', telefone: '(31) 99999-1234' }, c.cookie);
  assert.equal(mudou.status, 200);
  assert.equal(mudou.corpo.nome, 'Caio Martins');
  assert.equal(mudou.corpo.senhaHash, undefined);

  const salva = await api('PUT', '/usuarios/eu/foto', { foto: png }, c.cookie);
  assert.equal(salva.status, 200);
  const eu = (await api('GET', '/usuarios/eu', undefined, c.cookie)).corpo;
  assert.equal(eu.foto.fotoEm, salva.corpo.fotoEm);

  const ver = (cookie) => fetch(`${base}/usuarios/${eu.id}/foto`, { headers: { Cookie: cookie } }).then((r) => r.status);
  assert.equal(await ver(i.cookie), 200, 'o idoso da rede vê');
  assert.equal(await ver(estranho.cookie), 200, 'a foto do cuidador aparece na busca de Cuidadores');

  /* a foto de um familiar só a rede vê */
  const f = await novoFamiliar('familia2@exemplo.com', { convite: await codigoDe(i.cookie) });
  await api('PUT', '/usuarios/eu/foto', { foto: png }, f.cookie);
  const fid = (await api('GET', '/usuarios/eu', undefined, f.cookie)).corpo.id;
  const verFamiliar = (cookie) => fetch(`${base}/usuarios/${fid}/foto`, { headers: { Cookie: cookie } }).then((r) => r.status);
  assert.equal(await verFamiliar(c.cookie), 200, 'o cuidador da mesma rede vê');
  assert.equal(await verFamiliar(estranho.cookie), 404, 'quem é de fora não vê');
  const [idoso] = (await api('GET', '/idosos', undefined, i.cookie)).corpo;
  const rede = (await api('GET', `/idosos/${idoso.id}/rede`, undefined, i.cookie)).corpo;
  assert.equal(rede.find((m) => m.id === eu.id).foto.fotoEm, salva.corpo.fotoEm);
});
