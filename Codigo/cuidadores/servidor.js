import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { setServers } from 'node:dns';
import { autenticar, idososDoUsuario } from '../auth/acesso.js';
import { MSG_ENTRAR, MSG_SEM_ACESSO, MSG_SEM_PERMISSAO } from '../auth/express.js';
import { repoJson, repoMongo } from '../auth/repos.js';
import { carregarSegredo } from '../auth/sessao.js';

/* API dos cuidadores (RF002, RF003, RF004 e RF005):
   GET  /api/cuidadores                     lista com resumo para busca e filtros
   GET  /api/cuidadores/:id                 perfil completo, com avaliações
   POST /api/cuidadores/:id/avaliacoes      { nota 1–5, comentario }
   GET  /api/idosos                         idosos que podem receber atendimento
   POST /api/solicitacoes                   { cuidadorId, idosoId, servico, data, horaInicio, horaFim, mensagem }
   GET  /api/cuidadores/eu                  o cuidador lê o que escreveu sobre o próprio trabalho
   PUT  /api/cuidadores/eu                  ...e salva (Meu perfil, parte Meu trabalho)
   /api/conversas...                        mensagens entre a família e o cuidador (ver tratarConversas)
   Sem MONGODB_URI usa o db.json desta pasta (e grava nele). */

const arquivo = new URL('./db.json', import.meta.url);
const temporario = new URL('./db.json.tmp', import.meta.url);
/* quem pode ver o quê: no banco, ou no db.json global quando não há banco */
const acesso = process.env.MONGODB_URI ? repoMongo(() => banco) : repoJson();
const SERVICOS = ['acompanhante', 'tecnico-enfermagem', 'companhia', 'outro'];
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;
/* registros de conselho profissional que aparecem nas qualificações */
const REGISTRO = /\b(COREN|CRM|CREFITO|CRF|CRESS|CRN)\b/i;

let cliente;
let banco;
let fila = Promise.resolve();

/* no MongoDB o id do db.json fica no _id (padrão do Codigo/inicio); devolve sempre com "id" */
function comId({ _id, ...resto }) {
    return { id: resto.id ?? _id, ...resto };
}

async function lerDados() {
    if (banco) {
        const [usuarios, cuidadores, avaliacoes, clientes, idosos] = await Promise.all([
            banco.collection('usuarios').find({}, { projection: { _id: 1, id: 1, nome: 1, fotoEm: 1, telefone: 1 } }).toArray(),
            banco.collection('cuidadores').find({}).toArray(),
            banco.collection('avaliacoes').find({}).toArray(),
            banco.collection('clientes').find({}, { projection: { _id: 1, id: 1, usuarioId: 1, relacao: 1 } }).toArray(),
            banco.collection('idosos').find({}, { projection: { _id: 1, id: 1, nome: 1, apelido: 1, clienteId: 1, fotoEm: 1 } }).toArray()
        ]);

        return {
            usuarios: usuarios.map(comId),
            cuidadores: cuidadores.map(comId),
            avaliacoes: avaliacoes.map(comId),
            clientes: clientes.map(comId),
            idosos: idosos.map(comId)
        };
    }

    return JSON.parse(await readFile(arquivo, 'utf8'));
}

/* WhatsApp do cuidador: só de quem aceitou receber contato (Meu trabalho) e tem celular cadastrado.
   Devolve 55 + DDD + número, pronto para https://wa.me/ */
const CELULAR = /^[1-9]{2}9\d{8}$/;
const soNumeros = (telefone) => String(telefone || '').replace(/\D/g, '');

function whatsappDe(cuidador, usuario) {
    if (cuidador.contatoWhatsapp !== true) return null;
    const numero = soNumeros(usuario.telefone);
    return CELULAR.test(numero) ? '55' + numero : null;
}

/* O preço passou de por hora para por dia. Quem ainda tem só o valor por hora (cadastros antigos)
   aparece com a diária de 8 horas; ao salvar Meu trabalho, fica o valor por dia que o cuidador escolher. */
const HORAS_POR_DIA = 8;
function valorDiaDe(cuidador) {
    if (Number.isFinite(cuidador.valorDia)) return cuidador.valorDia;
    if (cuidador.valorDia === null) return null;
    return Number.isFinite(cuidador.valorHora) ? cuidador.valorHora * HORAS_POR_DIA : null;
}

function avaliacoesDe(cuidadorId, dados) {
    return (dados.avaliacoes || [])
        .filter(item => item.cuidadorId === cuidadorId && Number.isFinite(item.nota) && item.nota >= 1 && item.nota <= 5)
        .map(item => {
            const cliente = (dados.clientes || []).find(pessoa => pessoa.id === item.clienteId);
            const autor = dados.usuarios.find(pessoa => pessoa.id === cliente?.usuarioId);

            return {
                id: item.id,
                nota: item.nota,
                comentario: item.comentario || '',
                data: item.data,
                autor: autor?.nome?.trim().split(/\s+/)[0] || 'Cliente'
            };
        })
        .sort((a, b) => String(b.data).localeCompare(String(a.data)));
}

function media(avaliacoes) {
    if (!avaliacoes.length) return null;
    return Math.round((avaliacoes.reduce((total, a) => total + a.nota, 0) / avaliacoes.length) * 10) / 10;
}

/* resumo usado na lista com busca e filtros */
function montarResumo(cuidador, dados) {
    const usuario = dados.usuarios.find(item => item.id === cuidador.usuarioId);
    if (!usuario) return null;
    const avaliacoes = avaliacoesDe(cuidador.id, dados);

    return {
        id: cuidador.id,
        nome: usuario.nome,
        foto: cuidador.foto || '',
        /* foto da conta (Meu perfil), servida pela API do início: { usuarioId, fotoEm } */
        fotoConta: usuario.fotoEm ? { usuarioId: usuario.id, fotoEm: usuario.fotoEm } : null,
        whatsapp: whatsappDe(cuidador, usuario),
        experiencia: cuidador.experiencia || '',
        servicos: cuidador.servicos || [],
        bairro: cuidador.localizacao?.bairro || '',
        cidade: cuidador.localizacao?.cidade || '',
        dias: cuidador.disponibilidade?.dias || [],
        disponibilidade: cuidador.disponibilidade?.descricao || '',
        /* valor da diária (antes era por hora: valorDiaDe converte os antigos) */
        valorDia: valorDiaDe(cuidador),
        /* primeira frase da apresentação, para o cartão da lista */
        resumo: (cuidador.sobre || '').split(/(?<=[.!?])\s/)[0],
        especialidades: cuidador.especialidades || [],
        media: media(avaliacoes),
        totalAvaliacoes: avaliacoes.length,
        registroProfissional: (cuidador.qualificacoes || []).some(q => REGISTRO.test(q))
    };
}

function montarPerfil(cuidador, dados) {
    const resumo = montarResumo(cuidador, dados);
    if (!resumo) return null;

    // Somente os campos apresentados na tela, sem dados de login.
    return {
        ...resumo,
        sobre: cuidador.sobre || '',
        qualificacoes: cuidador.qualificacoes || [],
        fazNoAtendimento: cuidador.fazNoAtendimento || [],
        naoFaz: cuidador.naoFaz || [],
        diferenciais: cuidador.diferenciais || [],
        referencias: (cuidador.referencias || []).map(item => ({
            nome: item.nome,
            telefone: item.telefone
        })),
        localizacao: {
            cidade: cuidador.localizacao?.cidade || '',
            bairro: cuidador.localizacao?.bairro || ''
        },
        disponibilidade: {
            descricao: cuidador.disponibilidade?.descricao || '',
            dias: cuidador.disponibilidade?.dias || [],
            inicio: cuidador.disponibilidade?.inicio || '',
            fim: cuidador.disponibilidade?.fim || ''
        },
        avaliacoes: avaliacoesDe(cuidador.id, dados)
    };
}

function hoje() {
    return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
}

function agora() {
    return new Date().toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).replace(' ', 'T');
}

/* grava um documento novo na coleção (MongoDB ou db.json), uma gravação por vez */
function inserir(colecao, documento) {
    const tarefa = fila.then(async () => {
        if (banco) {
            const { id, ...resto } = documento;
            await banco.collection(colecao).insertOne({ _id: id, ...resto });
            return;
        }
        const dados = JSON.parse(await readFile(arquivo, 'utf8'));
        dados[colecao] = [...(dados[colecao] || []), documento];
        await writeFile(temporario, JSON.stringify(dados, null, 4) + '\n');
        await rename(temporario, arquivo);
    });
    fila = tarefa.catch(() => {});
    return tarefa;
}

/* atualiza campos de um documento (MongoDB ou db.json), uma gravação por vez */
function atualizar(colecao, id, campos) {
    const tarefa = fila.then(async () => {
        if (banco) {
            await banco.collection(colecao).updateOne({ $or: [{ _id: id }, { id }] }, { $set: campos });
            return;
        }
        const dados = JSON.parse(await readFile(arquivo, 'utf8'));
        dados[colecao] = (dados[colecao] || []).map(item => (item.id === id ? { ...item, ...campos } : item));
        await writeFile(temporario, JSON.stringify(dados, null, 4) + '\n');
        await rename(temporario, arquivo);
    });
    fila = tarefa.catch(() => {});
    return tarefa;
}

/* Meu trabalho: o que o cuidador conta sobre o atendimento dele */
const EXPERIENCIAS = ['0-1', '1-3', '3-5', '5-10', '10+'];
const DIAS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];

function textoCurto(valor, maximo) {
    return String(valor ?? '').trim().slice(0, maximo);
}

/* lista de frases curtas, sem repetidas e sem vazias */
function listaCurta(valor, maximoItens, maximoTexto = 80) {
    if (!Array.isArray(valor)) return [];
    return [...new Set(valor.map(item => textoCurto(item, maximoTexto)).filter(Boolean))].slice(0, maximoItens);
}

function validarTrabalho(corpo) {
    if (!corpo || typeof corpo !== 'object') return { erro: 'Requisição inválida.' };
    const sobre = textoCurto(corpo.sobre, 1200);
    if (sobre.length < 40) return { erro: 'Escreva uma apresentação com pelo menos 40 letras: como você trabalha e com quem.' };
    if (!EXPERIENCIAS.includes(corpo.experiencia)) return { erro: 'Escolha quanto tempo de experiência você tem.' };
    const servicos = SERVICOS.filter(s => Array.isArray(corpo.servicos) && corpo.servicos.includes(s));
    if (!servicos.length) return { erro: 'Marque pelo menos um serviço que você oferece.' };
    const dias = DIAS.filter(d => Array.isArray(corpo.dias) && corpo.dias.includes(d));
    const inicio = corpo.inicio || '';
    const fim = corpo.fim || '';
    if ((inicio && !HORA.test(inicio)) || (fim && !HORA.test(fim))) return { erro: 'Confira o horário de atendimento.' };
    let valorDia = null;
    if (corpo.valorDia !== null && corpo.valorDia !== '' && corpo.valorDia !== undefined) {
        /* "1.200,50" (com vírgula, o ponto separa milhar) ou "180.50" */
        const texto = String(corpo.valorDia).trim();
        const numero = texto.includes(',') ? texto.replace(/\./g, '').replace(',', '.') : texto;
        valorDia = Math.round(Number(numero) * 100) / 100;
        if (!Number.isFinite(valorDia) || valorDia < 0 || valorDia > 5000) {
            return { erro: 'Confira o valor da diária (até R$ 5.000) ou deixe em branco para combinar.' };
        }
    }
    return {
        campos: {
            sobre,
            experiencia: corpo.experiencia,
            servicos,
            especialidades: listaCurta(corpo.especialidades, 8, 50),
            qualificacoes: listaCurta(corpo.qualificacoes, 10, 120),
            fazNoAtendimento: listaCurta(corpo.fazNoAtendimento, 15),
            naoFaz: listaCurta(corpo.naoFaz, 15),
            diferenciais: listaCurta(corpo.diferenciais, 8),
            localizacao: { cidade: textoCurto(corpo.cidade, 60), bairro: textoCurto(corpo.bairro, 60) },
            disponibilidade: { descricao: textoCurto(corpo.descricao, 120), dias, inicio, fim },
            valorDia,
            contatoWhatsapp: corpo.contatoWhatsapp === true
        }
    };
}

/* o que o formulário Meu trabalho mostra */
function trabalhoDe(cuidador, usuario) {
    return {
        id: cuidador.id,
        sobre: cuidador.sobre || '',
        experiencia: cuidador.experiencia || '',
        servicos: cuidador.servicos || [],
        especialidades: cuidador.especialidades || [],
        qualificacoes: cuidador.qualificacoes || [],
        fazNoAtendimento: cuidador.fazNoAtendimento || [],
        naoFaz: cuidador.naoFaz || [],
        diferenciais: cuidador.diferenciais || [],
        cidade: cuidador.localizacao?.cidade || '',
        bairro: cuidador.localizacao?.bairro || '',
        dias: cuidador.disponibilidade?.dias || [],
        inicio: cuidador.disponibilidade?.inicio || '',
        fim: cuidador.disponibilidade?.fim || '',
        descricao: cuidador.disponibilidade?.descricao || '',
        valorDia: valorDiaDe(cuidador),
        contatoWhatsapp: cuidador.contatoWhatsapp === true,
        /* para avisar quando o WhatsApp não aparece por falta de celular na conta */
        temCelular: CELULAR.test(soNumeros(usuario?.telefone))
    };
}

function validarAvaliacao(corpo) {
    const nota = Number(corpo?.nota);
    if (!Number.isInteger(nota) || nota < 1 || nota > 5) return 'Escolha de 1 a 5 estrelas.';
    if (corpo.comentario && String(corpo.comentario).length > 400) return 'O comentário pode ter até 400 caracteres.';
    return null;
}

function validarSolicitacao(corpo, dados, permitidos) {
    if (!corpo) return 'Requisição inválida.';
    if (!dados.cuidadores.some(c => c.id === corpo.cuidadorId)) return 'Cuidador não encontrado.';
    if (!permitidos.includes(corpo.idosoId)) return MSG_SEM_ACESSO;
    if (!SERVICOS.includes(corpo.servico)) return 'Escolha o tipo de serviço.';
    if (!DATA.test(corpo.data || '') || corpo.data < hoje()) return 'Escolha uma data a partir de hoje.';
    if (!HORA.test(corpo.horaInicio || '') || !HORA.test(corpo.horaFim || '')) return 'Informe o horário de início e de fim.';
    if (corpo.horaFim === corpo.horaInicio) return 'O fim precisa ser diferente do início.';
    if (corpo.mensagem && String(corpo.mensagem).length > 500) return 'A mensagem pode ter até 500 caracteres.';
    return null;
}

/* Conversas (mensagens entre a família e o cuidador). O idoso ou o familiar escreve pelo perfil do cuidador;
   a conversa fica "pendente" até o cuidador aceitar (e responder) ou recusar. Depois de aceita, os dois escrevem.
   lidaFamilia / lidaCuidador: até quando cada lado já leu (para o aviso de mensagem nova). */
const MAX_MENSAGEM = 500;
const MAX_MENSAGENS = 300;

function falha(codigo, mensagem) {
    return Object.assign(new Error(mensagem), { codigo });
}

function textoDaMensagem(corpo, obrigatorio = true) {
    const texto = String(corpo?.texto ?? '').trim();
    if (!texto && obrigatorio) throw falha(400, 'Escreva a mensagem antes de enviar.');
    if (texto.length > MAX_MENSAGEM) throw falha(400, 'A mensagem pode ter até ' + MAX_MENSAGEM + ' caracteres.');
    return texto;
}

async function lerConversas(filtro) {
    if (banco) return (await banco.collection('conversas').find(filtro).toArray()).map(comId);
    const dados = JSON.parse(await readFile(arquivo, 'utf8'));
    return (dados.conversas || []).filter(c => Object.entries(filtro).every(([k, v]) => c[k] === v));
}

/* lê, altera e grava uma conversa de uma vez só (na fila das gravações).
   alterar(conversa ou null) devolve a conversa nova ou lança falha(...) */
function mudarConversa(id, alterar) {
    const tarefa = fila.then(async () => {
        if (banco) {
            const doc = await banco.collection('conversas').findOne({ _id: id });
            const nova = alterar(doc ? comId(doc) : null);
            const { id: _id, ...resto } = nova;
            await banco.collection('conversas').replaceOne({ _id }, resto, { upsert: true });
            return nova;
        }
        const dados = JSON.parse(await readFile(arquivo, 'utf8'));
        const lista = dados.conversas || [];
        const atual = lista.find(c => c.id === id) || null;
        const nova = alterar(atual);
        dados.conversas = atual ? lista.map(c => (c.id === id ? nova : c)) : [...lista, nova];
        await writeFile(temporario, JSON.stringify(dados, null, 4) + '\n');
        await rename(temporario, arquivo);
        return nova;
    });
    fila = tarefa.catch(() => {});
    return tarefa;
}

/* foto de quem escreveu pela família: a do idoso (conta dele) ou a da conta do familiar.
   { idosoId } ou { usuarioId } na coleção "fotos", e a versão (fotoEm) para o endereço da imagem */
function fotoDaFamilia(conversa, dados) {
    const usuario = dados.usuarios.find(u => u.id === conversa.familiaUsuarioId);
    if (conversa.familiaPapel === 'idoso') {
        const cliente = (dados.clientes || []).find(c => c.usuarioId === conversa.familiaUsuarioId && c.relacao === 'proprio');
        const idoso = cliente && (dados.idosos || []).find(i => i.clienteId === cliente.id);
        return idoso?.fotoEm ? { filtro: { idosoId: idoso.id }, fotoEm: idoso.fotoEm } : null;
    }
    return usuario?.fotoEm ? { filtro: { usuarioId: usuario.id }, fotoEm: usuario.fotoEm } : null;
}

function novaMensagem(de, texto) {
    return { id: 'msg-' + randomUUID(), de, texto, em: new Date().toISOString() };
}

/* o que cada lado vê da conversa: o nome do outro, as mensagens e o que ainda não leu */
function vistaConversa(conversa, lado, dados) {
    const cuidador = dados.cuidadores.find(c => c.id === conversa.cuidadorId);
    const usuario = cuidador && dados.usuarios.find(u => u.id === cuidador.usuarioId);
    const lida = lado === 'familia' ? conversa.lidaFamilia : conversa.lidaCuidador;
    const doOutro = lado === 'familia' ? 'cuidador' : 'familia';
    const mensagens = conversa.mensagens || [];
    return {
        id: conversa.id,
        lado,
        status: conversa.status,
        criadaEm: conversa.criadaEm,
        atualizadaEm: conversa.atualizadaEm,
        respondidaEm: conversa.respondidaEm || null,
        mensagens,
        naoLidas: mensagens.filter(m => m.de === doOutro && (!lida || m.em > lida)).length,
        /* a família ainda não viu que o cuidador recusou */
        recusaNova: lado === 'familia' && conversa.status === 'recusada' && (!lida || (conversa.respondidaEm || '') > lida),
        cuidador: {
            id: conversa.cuidadorId,
            nome: usuario?.nome || 'Cuidador(a)',
            fotoConta: usuario?.fotoEm ? { usuarioId: usuario.id, fotoEm: usuario.fotoEm } : null
        },
        familia: {
            nome: conversa.familiaNome || 'Família',
            papel: conversa.familiaPapel || 'cliente',
            /* versão da foto; a imagem sai de GET /api/conversas/:id/foto, só para os dois lados da conversa */
            fotoEm: fotoDaFamilia(conversa, dados)?.fotoEm || null
        }
    };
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
        if (Buffer.byteLength(corpo) > 16384) throw new Error('Corpo muito grande.');
    }
    return JSON.parse(corpo || '{}');
}

/* GET  /api/conversas                    as conversas de quem está logado (família ou cuidador)
   POST /api/conversas                    { cuidadorId, texto }  a família escreve (abre o pedido ou continua)
   POST /api/conversas/:id/resposta       { aceitar, texto? }    o cuidador aceita (e responde) ou recusa
   POST /api/conversas/:id/mensagens      { texto }              qualquer um dos dois, depois de aceita
   POST /api/conversas/:id/lida           marca como lida para quem pediu */
async function tratarConversas(requisicao, resposta, url, metodo, quem) {
    const cuidador = quem.papel === 'cuidador';
    if (cuidador && !quem.perfil) throw falha(403, MSG_SEM_PERMISSAO);
    const lado = cuidador ? 'cuidador' : 'familia';
    const minhas = () => lerConversas(cuidador ? { cuidadorId: quem.perfil.id } : { familiaUsuarioId: quem.usuario.id });
    const enviar = async (codigo, conversa) => responder(resposta, codigo, vistaConversa(conversa, lado, await lerDados()));

    if (url.pathname === '/api/conversas') {
        if (metodo === 'GET') {
            const [lista, dados] = await Promise.all([minhas(), lerDados()]);
            responder(resposta, 200, lista
                .sort((a, b) => String(b.atualizadaEm).localeCompare(String(a.atualizadaEm)))
                .map(c => vistaConversa(c, lado, dados)));
            return;
        }
        if (metodo !== 'POST') throw falha(405, 'Método não permitido.');
        if (cuidador) throw falha(403, 'Quem começa a conversa é a família, pelo perfil do cuidador.');
        const corpo = await lerCorpo(requisicao).catch(() => null);
        const texto = textoDaMensagem(corpo);
        const dados = await lerDados();
        if (!dados.cuidadores.some(c => c.id === corpo.cuidadorId)) throw falha(404, 'Cuidador não encontrado.');
        /* com uma conversa em aberto com o mesmo cuidador, a mensagem entra nela */
        const aberta = (await minhas()).find(c => c.cuidadorId === corpo.cuidadorId && c.status !== 'recusada');
        const id = aberta?.id || 'cnv-' + randomUUID();
        const conversa = await mudarConversa(id, atual => {
            const mensagem = novaMensagem('familia', texto);
            if (atual) {
                if ((atual.mensagens || []).length >= MAX_MENSAGENS) throw falha(409, 'Esta conversa chegou ao limite de mensagens.');
                return { ...atual, mensagens: [...atual.mensagens, mensagem], atualizadaEm: mensagem.em, lidaFamilia: mensagem.em };
            }
            return {
                id,
                familiaUsuarioId: quem.usuario.id,
                familiaNome: quem.usuario.nome,
                familiaPapel: quem.papel,
                cuidadorId: corpo.cuidadorId,
                status: 'pendente',
                mensagens: [mensagem],
                criadaEm: mensagem.em,
                atualizadaEm: mensagem.em,
                respondidaEm: null,
                lidaFamilia: mensagem.em,
                lidaCuidador: null
            };
        });
        await enviar(aberta ? 200 : 201, conversa);
        return;
    }

    /* a foto de quem escreveu pela família: o cuidador ainda não está na rede do idoso, então a API do
       Início não mostraria; aqui só quem participa da conversa recebe */
    const rotaFoto = url.pathname.match(/^\/api\/conversas\/([a-zA-Z0-9-]+)\/foto$/);
    if (rotaFoto && metodo === 'GET') {
        const conversa = (await minhas()).find(c => c.id === rotaFoto[1]);
        const foto = conversa && fotoDaFamilia(conversa, await lerDados());
        const imagem = foto && banco && await banco.collection('fotos').findOne(foto.filtro);
        if (!imagem) throw falha(404, 'Sem foto.');
        resposta.writeHead(200, { 'Content-Type': imagem.tipo, 'Cache-Control': 'private, max-age=86400' });
        resposta.end(Buffer.from(imagem.dados, 'base64'));
        return;
    }

    const rota = url.pathname.match(/^\/api\/conversas\/([a-zA-Z0-9-]+)\/(resposta|mensagens|lida)$/);
    if (!rota || metodo !== 'POST') throw falha(404, 'Página não encontrada.');
    const [, id, acao] = rota;
    /* só os dois lados da conversa enxergam ela; para os outros, não existe */
    const existente = (await minhas()).find(c => c.id === id);
    if (!existente) throw falha(404, 'Conversa não encontrada.');
    const corpo = acao === 'lida' ? {} : await lerCorpo(requisicao).catch(() => null);
    const campoLida = cuidador ? 'lidaCuidador' : 'lidaFamilia';

    if (acao === 'lida') {
        const conversa = await mudarConversa(id, atual => ({ ...atual, [campoLida]: new Date().toISOString() }));
        await enviar(200, conversa);
        return;
    }

    if (acao === 'resposta') {
        if (!cuidador) throw falha(403, MSG_SEM_PERMISSAO);
        if (typeof corpo?.aceitar !== 'boolean') throw falha(400, 'Diga se aceita ou recusa a conversa.');
        const texto = textoDaMensagem(corpo, false);
        const conversa = await mudarConversa(id, atual => {
            if (atual.status !== 'pendente') throw falha(409, 'Esta conversa já foi respondida.');
            const em = new Date().toISOString();
            const mensagens = texto ? [...atual.mensagens, novaMensagem('cuidador', texto)] : atual.mensagens;
            return { ...atual, status: corpo.aceitar ? 'aceita' : 'recusada', mensagens, respondidaEm: em, atualizadaEm: em, lidaCuidador: em };
        });
        await enviar(200, conversa);
        return;
    }

    const texto = textoDaMensagem(corpo);
    const conversa = await mudarConversa(id, atual => {
        if (atual.status === 'recusada') throw falha(409, 'Esta conversa foi recusada. ' + (cuidador ? '' : 'Você pode escrever de novo pelo perfil do cuidador.'));
        if (cuidador && atual.status === 'pendente') throw falha(409, 'Aceite a conversa antes de responder.');
        if ((atual.mensagens || []).length >= MAX_MENSAGENS) throw falha(409, 'Esta conversa chegou ao limite de mensagens.');
        const mensagem = novaMensagem(lado, texto);
        return { ...atual, mensagens: [...atual.mensagens, mensagem], atualizadaEm: mensagem.em, [campoLida]: mensagem.em };
    });
    await enviar(201, conversa);
}

/* embutido: devolve só o tratador das requisições, para o servidor único (Codigo/servidor-unico) */
async function iniciar({ embutido = false } = {}) {
    carregarSegredo();
    if (process.env.MONGODB_URI) {
        if (process.env.MONGODB_DNS) {
            setServers(process.env.MONGODB_DNS.split(',').map(endereco => endereco.trim()));
        }

        const { MongoClient } = await import('mongodb');
        cliente = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 7000 });
        await cliente.connect();
        banco = cliente.db(process.env.MONGODB_DB || 'acessamob');
    }

    await lerDados();

    const tratar = async (requisicao, resposta) => {
        try {
            const url = new URL(requisicao.url, 'http://localhost');
            const metodo = requisicao.method;

            if (metodo === 'GET' && url.pathname === '/api/saude') {
                responder(resposta, 200, { ok: true });
                return;
            }

            /* daqui para baixo, só com a sessão (cookie assinado; Codigo/auth) */
            const quem = await autenticar(acesso, requisicao.headers.cookie);
            if (!quem) {
                responder(resposta, 401, { mensagem: MSG_ENTRAR });
                return;
            }
            const familia = quem.papel !== 'cuidador';
            const meusIdosos = () => idososDoUsuario(acesso, quem.usuario);

            if (metodo === 'GET' && url.pathname === '/api/cuidadores') {
                const dados = await lerDados();
                responder(resposta, 200, dados.cuidadores.map(c => montarResumo(c, dados)).filter(Boolean));
                return;
            }

            if (url.pathname === '/api/cuidadores/eu' && (metodo === 'GET' || metodo === 'PUT')) {
                if (quem.papel !== 'cuidador' || !quem.perfil) {
                    responder(resposta, 403, { mensagem: MSG_SEM_PERMISSAO });
                    return;
                }
                if (metodo === 'PUT') {
                    const { erro, campos } = validarTrabalho(await lerCorpo(requisicao).catch(() => null));
                    if (erro) {
                        responder(resposta, 400, { mensagem: erro });
                        return;
                    }
                    await atualizar('cuidadores', quem.perfil.id, { ...campos, valorHora: null });
                }
                const dados = await lerDados();
                const cuidador = dados.cuidadores.find(item => item.id === quem.perfil.id);
                const usuario = dados.usuarios.find(item => item.id === quem.usuario.id);
                responder(resposta, 200, trabalhoDe(cuidador, usuario));
                return;
            }

            if (metodo === 'GET' && url.pathname === '/api/idosos') {
                responder(resposta, 200, (await meusIdosos()).map(i => ({ id: i.id, nome: i.nome, apelido: i.apelido || '' })));
                return;
            }

            const rotaPerfil = url.pathname.match(/^\/api\/cuidadores\/([a-zA-Z0-9-]+)$/);
            if (metodo === 'GET' && rotaPerfil) {
                const dados = await lerDados();
                const cuidador = dados.cuidadores.find(item => item.id === rotaPerfil[1]);
                const perfil = cuidador ? montarPerfil(cuidador, dados) : null;

                if (!perfil) {
                    responder(resposta, 404, { mensagem: 'Perfil não encontrado.' });
                    return;
                }

                responder(resposta, 200, perfil);
                return;
            }

            const rotaAvaliar = url.pathname.match(/^\/api\/cuidadores\/([a-zA-Z0-9-]+)\/avaliacoes$/);
            if (metodo === 'POST' && rotaAvaliar) {
                const corpo = await lerCorpo(requisicao).catch(() => null);
                const dados = await lerDados();
                if (!dados.cuidadores.some(c => c.id === rotaAvaliar[1])) {
                    responder(resposta, 404, { mensagem: 'Perfil não encontrado.' });
                    return;
                }
                /* só avalia quem foi atendido: o cuidador tem (ou teve) vínculo com um idoso da família */
                const ids = familia ? (await meusIdosos()).map(i => i.id) : [];
                const vinculos = await acesso.listar('vinculos', { cuidadorId: rotaAvaliar[1] });
                if (!vinculos.some(v => ids.includes(v.idosoId))) {
                    responder(resposta, 403, { mensagem: 'Só famílias atendidas por este cuidador podem avaliar.' });
                    return;
                }
                const problema = validarAvaliacao(corpo);
                if (problema) {
                    responder(resposta, 400, { mensagem: problema });
                    return;
                }
                const avaliacao = {
                    id: 'ava-' + randomUUID(),
                    agendamentoId: null,
                    clienteId: quem.perfil.id,
                    cuidadorId: rotaAvaliar[1],
                    nota: Number(corpo.nota),
                    comentario: String(corpo.comentario || '').trim(),
                    data: hoje()
                };
                await inserir('avaliacoes', avaliacao);
                const atualizados = await lerDados();
                responder(resposta, 201, montarPerfil(atualizados.cuidadores.find(c => c.id === rotaAvaliar[1]), atualizados));
                return;
            }

            if (metodo === 'POST' && url.pathname === '/api/solicitacoes') {
                const corpo = await lerCorpo(requisicao).catch(() => null);
                const dados = await lerDados();
                if (!familia) {
                    responder(resposta, 403, { mensagem: MSG_SEM_PERMISSAO });
                    return;
                }
                const problema = validarSolicitacao(corpo, dados, (await meusIdosos()).map(i => i.id));
                if (problema) {
                    responder(resposta, 400, { mensagem: problema });
                    return;
                }
                const solicitacao = {
                    id: 'sol-' + randomUUID(),
                    clienteId: quem.perfil.id,
                    cuidadorId: corpo.cuidadorId,
                    idosoId: corpo.idosoId,
                    servico: corpo.servico,
                    data: corpo.data,
                    horaInicio: corpo.horaInicio,
                    horaFim: corpo.horaFim,
                    recorrencia: [],
                    mensagem: String(corpo.mensagem || '').trim(),
                    status: 'pendente',
                    criadaEm: agora(),
                    respondidaEm: null
                };
                await inserir('solicitacoes', solicitacao);
                responder(resposta, 201, solicitacao);
                return;
            }

            if (url.pathname === '/api/conversas' || url.pathname.startsWith('/api/conversas/')) {
                await tratarConversas(requisicao, resposta, url, metodo, quem);
                return;
            }

            responder(resposta, 404, { mensagem: 'Página não encontrada.' });
        } catch (erro) {
            if (erro.codigo) {
                responder(resposta, erro.codigo, { mensagem: erro.message });
                return;
            }
            console.error(erro);
            responder(resposta, 500, { mensagem: 'Não foi possível acessar os dados.' });
        }
    };

    if (embutido) return tratar;
    const servidor = createServer(tratar);

    servidor.on('error', async erro => {
        console.error('Não foi possível iniciar a API. Código:', erro.code);
        await cliente?.close();
        process.exit(1);
    });

    /* local: só este computador; na hospedagem (Render define RENDER) ou com HOST=0.0.0.0: todas as interfaces */
    const host = process.env.HOST || (process.env.RENDER ? '0.0.0.0' : '127.0.0.1');
    servidor.listen(Number(process.env.PORT || 3006), host, () => {
        console.log('API de cuidadores: http://' + host + ':' + (process.env.PORT || 3006));
        console.log('Banco:', banco ? 'MongoDB' : 'db.json');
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
    console.error('Não foi possível abrir o banco. Confira o db.json ou a conexão no .env.');
    console.error(erro.message);
    await cliente?.close();
    process.exit(1);
});
