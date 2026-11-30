import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { setServers } from 'node:dns';
import { autenticar, idososDoUsuario, temAcesso } from '../auth/acesso.js';
import { MSG_ENTRAR, MSG_SEM_ACESSO } from '../auth/express.js';
import { repoJson, repoMongo } from '../auth/repos.js';
import { carregarSegredo } from '../auth/sessao.js';

const arquivo = new URL('./db.json', import.meta.url);
const temporario = new URL('./db.json.tmp', import.meta.url);
const usaMongo = Boolean(process.env.MONGODB_URI);
let cliente;
let banco;
let fila = Promise.resolve();
/* quem pode ver o quê: no banco, ou no db.json global quando não há banco */
const acesso = usaMongo ? repoMongo(() => banco) : repoJson();

function hoje() {
    return new Date().toLocaleDateString('sv-SE', {
        timeZone: 'America/Sao_Paulo'
    });
}

function horaAtual() {
    return new Date().toLocaleTimeString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/* no MongoDB o id do db.json fica no _id (padrão do Codigo/inicio); devolve sempre com "id" */
function comId({ _id, ...resto }) {
    return { id: resto.id ?? _id, ...resto };
}

async function lerDados() {
    if (usaMongo) {
        const [idosos, medicamentos, registros] = await Promise.all([
            banco.collection('idosos').find({}).toArray(),
            banco.collection('medicamentos').find({}).toArray(),
            banco.collection('registros').find({}).toArray()
        ]);

        return { idosos: idosos.map(comId), medicamentos: medicamentos.map(comId), registros: registros.map(comId) };
    }

    return JSON.parse(await readFile(arquivo, 'utf8'));
}

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

/* o remédio vale nesta data? (dias da semana e, se veio da agenda para um dia só, início e fim) */
function valeNoDia(medicamento, data) {
    if (medicamento.dataInicio && data < medicamento.dataInicio) return false;
    if (medicamento.dataFim && data > medicamento.dataFim) return false;
    const dias = medicamento.diasSemana;
    return !dias?.length || dias.includes(DIAS[new Date(data + 'T12:00:00Z').getUTCDay()]);
}

function montarDoses(dados, idosoId, data) {
    const doses = [];

    for (const medicamento of dados.medicamentos) {
        if (medicamento.idosoId !== idosoId || !medicamento.ativo || !valeNoDia(medicamento, data)) {
            continue;
        }

        for (const horario of medicamento.horarios) {
            const registros = dados.registros.filter(registro => {
                return registro.tipo === 'medicamento'
                    && registro.itemId === medicamento.id
                    && registro.idosoId === idosoId
                    && registro.data === data
                    && registro.horarioPrevisto === horario;
            });

            /* adiada no Início: vale o horário novo */
            const adiado = registros.find(registro => registro.horarioAdiado)?.horarioAdiado;
            let status = 'Pendente';

            if (registros.some(registro => registro.status === 'feito')) {
                status = 'Tomado';
            } else if (registros.some(registro => registro.status === 'recusou')) {
                status = 'Recusado';
            }

            doses.push({
                id: medicamento.id + '@' + horario,
                medicamentoId: medicamento.id,
                idosoId,
                nome: medicamento.nome,
                dosagem: medicamento.dosagem,
                horario: adiado || horario,
                horarioPrevisto: horario,
                frequencia: typeof medicamento.frequencia === 'number'
                    ? medicamento.frequencia + (medicamento.frequencia === 1 ? ' vez ao dia' : ' vezes ao dia')
                    : medicamento.frequencia,
                observacoes: medicamento.observacoes || 'Sem observações.',
                via: medicamento.via,
                forma: medicamento.forma,
                status,
                data
            });
        }
    }

    return doses.sort((primeiro, segundo) => primeiro.horario.localeCompare(segundo.horario));
}

async function alterarRegistro(idDose, status, dataTela, usuario) {
    const data = hoje();

    // Uma tela aberta ontem precisa ser recarregada antes de confirmar doses.
    if (dataTela !== data) {
        return { codigo: 409, mensagem: 'O dia mudou. Recarregue a tela antes de registrar.' };
    }

    const dados = await lerDados();
    const separador = idDose.lastIndexOf('@');
    const medicamentoId = idDose.slice(0, separador);
    const horario = idDose.slice(separador + 1);
    const medicamento = dados.medicamentos.find(item => item.id === medicamentoId && item.ativo);

    if (!medicamento || !medicamento.horarios.includes(horario) || !valeNoDia(medicamento, data)) {
        return { codigo: 404, mensagem: 'Dose não encontrada.' };
    }

    if (!(await temAcesso(acesso, usuario, medicamento.idosoId))) {
        return { codigo: 404, mensagem: 'Dose não encontrada.' };
    }

    /* uma dose tem no máximo um registro: "feito" (Tomado) ou "recusou" (Recusado);
       Pendente apaga o que houver */
    const base = {
        tipo: 'medicamento',
        itemId: medicamentoId,
        idosoId: medicamento.idosoId,
        data,
        horarioPrevisto: horario
    };
    const statusRegistro = { Tomado: 'feito', Recusado: 'recusou' }[status];
    const campos = statusRegistro && {
        status: statusRegistro,
        horarioRegistro: horaAtual(),
        registradoPor: usuario.id
    };

    function daDose(registro) {
        return Object.entries(base).every(([campo, valor]) => registro[campo] === valor);
    }

    /* o registro pode já existir só com o adiamento feito no Início (horarioAdiado): atualiza o mesmo
       documento, que tem índice único por dose, e guarda o adiamento */
    if (usaMongo) {
        const registros = banco.collection('registros');
        if (campos) {
            await registros.updateOne(
                base,
                { $set: campos, $setOnInsert: { _id: 'reg-' + randomUUID() } },
                { upsert: true }
            );
        } else {
            await registros.updateOne(base, { $unset: { status: '', horarioRegistro: '', registradoPor: '' } });
            await registros.deleteOne({ ...base, horarioAdiado: { $in: [null, ''] } });
        }
    } else {
        const atual = dados.registros.find(daDose);
        dados.registros = dados.registros.filter(registro => !daDose(registro));
        if (campos) {
            dados.registros.push({ id: 'reg-' + randomUUID(), ...base, ...atual, ...campos });
        } else if (atual?.horarioAdiado) {
            const { status: _s, horarioRegistro: _h, registradoPor: _r, ...resto } = atual;
            dados.registros.push(resto);
        }

        await writeFile(temporario, JSON.stringify(dados, null, 4) + '\n');
        await rename(temporario, arquivo);
    }

    const atualizados = await lerDados();
    const dose = montarDoses(atualizados, medicamento.idosoId, data).find(item => item.id === idDose);
    return { codigo: 200, dose };
}

function responder(resposta, codigo, dados) {
    resposta.writeHead(codigo, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
    });
    resposta.end(JSON.stringify(dados));
}

async function lerCorpo(requisicao) {
    let corpo = '';

    for await (const parte of requisicao) {
        corpo += parte;
        if (Buffer.byteLength(corpo) > 4096) {
            throw new Error('Corpo muito grande.');
        }
    }

    return JSON.parse(corpo);
}

async function importarMongo() {
    const dados = JSON.parse(await readFile(arquivo, 'utf8'));

    for (const [nome, conteudo] of Object.entries(dados)) {
        if (Array.isArray(conteudo)) {
            /* mesmo padrão do Codigo/inicio: o id do db.json vira o _id. Antes havia um índice
               único em "id", que falhava quando o seed do início já tinha criado a coleção. */
            for (const { id, ...documento } of conteudo) {
                /* o cadastro de medicamentos grava com "id" e _id próprio: procura pelos dois */
                await banco.collection(nome).updateOne(
                    { $or: [{ _id: id }, { id }] },
                    { $setOnInsert: { _id: id, ...documento, id } },
                    { upsert: true }
                );
            }
        } else {
            await banco.collection(nome).updateOne(
                { _id: 'catalogo' },
                { $setOnInsert: conteudo },
                { upsert: true }
            );
        }
    }

    console.log('Dados importados. Documentos existentes não foram substituídos.');
}

/* embutido: devolve só o tratador das requisições, para o servidor único (Codigo/servidor-unico) */
async function iniciar({ embutido = false } = {}) {
    if (!process.argv.includes('--importar')) carregarSegredo();
    if (usaMongo) {
        if (process.env.MONGODB_DNS) {
            setServers(process.env.MONGODB_DNS.split(',').map(endereco => endereco.trim()));
        }

        const { MongoClient } = await import('mongodb');
        cliente = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
        await cliente.connect();
        banco = cliente.db(process.env.MONGODB_DB || 'acessamob');
    }

    if (process.argv.includes('--importar')) {
        if (!usaMongo) {
            throw new Error('Configure MONGODB_URI no .env antes de importar.');
        }
        await importarMongo();
        await cliente.close();
        return;
    }

    await lerDados();

    const tratar = async (requisicao, resposta) => {
        try {
            const url = new URL(requisicao.url, 'http://localhost');

            if (requisicao.method === 'GET' && url.pathname === '/api/saude') {
                responder(resposta, 200, { ok: true });
                return;
            }

            /* daqui para baixo, só com a sessão (cookie assinado; Codigo/auth) */
            const quem = await autenticar(acesso, requisicao.headers.cookie);
            if (!quem) {
                responder(resposta, 401, { mensagem: MSG_ENTRAR });
                return;
            }

            if (requisicao.method === 'GET' && url.pathname === '/api/idosos') {
                const lista = await idososDoUsuario(acesso, quem.usuario);
                responder(resposta, 200, lista.map(idoso => ({ id: idoso.id, nome: idoso.nome })));
                return;
            }

            if (requisicao.method === 'GET' && url.pathname === '/api/medicamentos') {
                await fila;
                const dados = await lerDados();
                const idosoId = url.searchParams.get('idosoId');
                if (!(await temAcesso(acesso, quem.usuario, idosoId))) {
                    responder(resposta, 403, { mensagem: MSG_SEM_ACESSO });
                    return;
                }
                responder(resposta, 200, montarDoses(dados, idosoId, hoje()));
                return;
            }

            if (requisicao.method === 'PATCH' && url.pathname.startsWith('/api/medicamentos/')) {
                let corpo;
                let id;

                try {
                    corpo = await lerCorpo(requisicao);
                    id = decodeURIComponent(url.pathname.slice('/api/medicamentos/'.length));
                } catch {
                    responder(resposta, 400, { mensagem: 'Requisição inválida.' });
                    return;
                }

                if (!corpo || !['Tomado', 'Pendente', 'Recusado'].includes(corpo.status)) {
                    responder(resposta, 400, { mensagem: 'Status inválido.' });
                    return;
                }

                // Uma gravação por vez para não perder registros de outras doses.
                const tarefa = fila.then(() => alterarRegistro(id, corpo.status, corpo.data, quem.usuario));
                fila = tarefa.catch(() => {});
                const resultado = await tarefa;
                responder(resposta, resultado.codigo, resultado.dose || { mensagem: resultado.mensagem });
                return;
            }

            responder(resposta, 404, { mensagem: 'Rota não encontrada.' });
        } catch (erro) {
            console.error(erro);
            responder(resposta, 500, { mensagem: 'Não foi possível acessar os dados.' });
        }
    };

    if (embutido) return tratar;
    const servidor = createServer(tratar);

    servidor.on('error', async erro => {
        console.error('Falha ao iniciar API. Código:', erro.code);
        await cliente?.close();
        process.exit(1);
    });

    /* local: só este computador; na hospedagem (Render define RENDER) ou com HOST=0.0.0.0: todas as interfaces */
    const host = process.env.HOST || (process.env.RENDER ? '0.0.0.0' : '127.0.0.1');
    servidor.listen(Number(process.env.PORT || 3005), host, () => {
        console.log('API de medicamentos: http://' + host + ':' + (process.env.PORT || 3005));
        console.log('Banco:', usaMongo ? 'MongoDB' : 'db.json');
    });

    function encerrar() {
        servidor.close(async () => {
            await fila;
            await cliente?.close();
            process.exit(0);
        });
    }

    process.on('SIGINT', encerrar);
    process.on('SIGTERM', encerrar);
}

export const montar = () => iniciar({ embutido: true });

/* sozinho (npm run api): abre a própria porta */
const executadoDireto = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (executadoDireto) iniciar().catch(async erro => {
    console.error('Falha ao abrir os dados. Confira db.json ou a conexão MongoDB no .env.');
    console.error(erro.message);
    await cliente?.close();
    process.exit(1);
});
