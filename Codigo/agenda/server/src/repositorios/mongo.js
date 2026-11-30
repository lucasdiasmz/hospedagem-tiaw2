import { MongoClient } from 'mongodb';
import { COLECOES, lerDadosIniciais, novoId } from '../dados/db.js';

/* Uma coleção do MongoDB para cada lista de db.json (usuarios, idosos, medicamentos...).
   O "id" do db.json vira o _id (string), e os catálogos ficam num documento só em "catalogos". */

function paraMongo(filtro) {
  const { id, ...resto } = filtro;
  return id === undefined ? resto : { _id: id, ...resto };
}

function semMongoId(doc) {
  if (!doc) return null;
  const { _id, ...resto } = doc;
  return { id: _id, ...resto };
}

/* o cadastro de medicamentos (Mongoose) procura pelo campo "id", com índice único: sem ele, o segundo
   remédio criado por aqui era recusado e o cadastro não conseguia editar */
const COM_ID = ['medicamentos'];
const comCampoId = (colecao, doc) => (COM_ID.includes(colecao) ? { ...doc, id: doc._id } : doc);

/* no servidor único as APIs sobem juntas: com o banco vazio, outra pode gravar o mesmo documento antes */
async function ignorarRepetido(promessa) {
  try {
    await promessa;
  } catch (e) {
    if (e.code !== 11000) throw e;
  }
}

/* { a: 1, b: null } → { $set: { a: 1 }, $unset: { b: '' } } */
function operacoes(mudanca) {
  const op = {};
  Object.entries(mudanca).forEach(([k, v]) => {
    if (v === null) (op.$unset ||= {})[k] = '';
    else (op.$set ||= {})[k] = v;
  });
  return op;
}

export function criarRepositorioMongo(uri, nomeBanco) {
  const cliente = new MongoClient(uri);
  let db;

  const col = (nome) => db.collection(nome);

  return {
    tipo: 'mongo',

    async conectar() {
      await cliente.connect();
      db = cliente.db(nomeBanco);

      await col('registros').createIndex(
        { idosoId: 1, data: 1, tipo: 1, itemId: 1, horarioPrevisto: 1 },
        { unique: true },
      );
      await col('anotacoes').createIndex({ idosoId: 1, data: 1 });
      await col('eventosAgenda').createIndex({ idosoId: 1, data: 1 });

      /* popula com db.json só um banco novo (ainda sem catálogos). Um banco já em uso, mesmo com
         coleções esvaziadas de propósito (contas apagadas), não recebe os dados de exemplo de novo. */
      const dados = lerDadosIniciais();
      const bancoNovo = !(await col('catalogos').findOne({ _id: 'catalogos' }));
      for (const nome of bancoNovo ? COLECOES : []) {
        if (dados[nome]?.length && !(await col(nome).estimatedDocumentCount())) {
          const docs = dados[nome].map((d) => comCampoId(nome, paraMongo(d)));
          await ignorarRepetido(col(nome).insertMany(docs, { ordered: false }));
        }
      }
      await ignorarRepetido(col('catalogos').updateOne({ _id: 'catalogos' }, { $setOnInsert: dados.catalogos }, { upsert: true }));

      /* tipos de compromisso novos no db.json (ex.: anotação) chegam também aos bancos já em uso */
      const atual = await col('catalogos').findOne({ _id: 'catalogos' }, { projection: { tiposEvento: 1 } });
      const existentes = new Set((atual?.tiposEvento || []).map((t) => t.id));
      const faltam = (dados.catalogos?.tiposEvento || []).filter((t) => !existentes.has(t.id));
      if (faltam.length) {
        await col('catalogos').updateOne({ _id: 'catalogos' }, { $push: { tiposEvento: { $each: faltam } } });
      }
    },

    async fechar() {
      await cliente.close();
    },

    async buscarCatalogos() {
      const { _id, ...catalogos } = await col('catalogos').findOne({ _id: 'catalogos' });
      return catalogos;
    },

    async listar(colecao, filtro = {}) {
      return (await col(colecao).find(paraMongo(filtro)).toArray()).map(semMongoId);
    },

    async buscar(colecao, id) {
      return semMongoId(await col(colecao).findOne({ _id: id }));
    },

    async inserir(colecao, dados) {
      const doc = comCampoId(colecao, { _id: novoId(colecao), ...dados });
      await col(colecao).insertOne(doc);
      return semMongoId(doc);
    },

    async atualizar(colecao, id, mudanca) {
      const doc = await col(colecao).findOneAndUpdate({ _id: id }, operacoes(mudanca), { returnDocument: 'after' });
      return semMongoId(doc);
    },

    async remover(colecao, id) {
      const { deletedCount } = await col(colecao).deleteOne({ _id: id });
      return deletedCount > 0;
    },

    async salvarRegistro(chave, mudanca) {
      const op = operacoes(mudanca);
      op.$setOnInsert = { _id: novoId('registros') };
      const doc = await col('registros').findOneAndUpdate(chave, op, { upsert: true, returnDocument: 'after' });
      return semMongoId(doc);
    },
  };
}
