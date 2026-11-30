import 'dotenv/config';
import { conectar, criarApp } from './app.js';
import { carregarSegredo } from '../../../auth/sessao.js';

/* porta 3003: 3001 e 3002 são dos backends da homepage e da agenda (ver Codigo/README.md) */
const PORTA = process.env.PORT || 3003;

if (!process.env.MONGODB_URI) {
  console.error('Defina MONGODB_URI no arquivo .env (veja o .env.example).');
  process.exit(1);
}

carregarSegredo();
const app = criarApp();

await conectar();
console.log('Conectado ao MongoDB');
app.listen(PORTA, () => console.log('API em http://localhost:' + PORTA));
