import mongoose from 'mongoose';
import { repoMongo } from '../../../auth/repos.js';

/* leitura das coleções comuns (usuários, vínculos, idosos) pela mesma conexão */
export const repo = repoMongo(() => (process.env.MONGODB_DB
  ? mongoose.connection.useDb(process.env.MONGODB_DB, { useCache: true }).db
  : mongoose.connection.db));
