import 'dotenv/config';
import { conectar, criarApp } from './app.js';
import { carregarSegredo } from '../../../auth/sessao.js';

/* porta 3004 para poder rodar junto com as outras APIs (ver Codigo/README.md) */
const PORTA = process.env.PORT || 3004;

if (!process.env.MONGODB_URI) {
  console.error('Defina MONGODB_URI no arquivo .env (veja o .env.example).');
  process.exit(1);
}

carregarSegredo();
const app = criarApp();

await conectar();
console.log('Conectado ao MongoDB');
app.listen(PORTA, () => console.log('API em http://localhost:' + PORTA));
