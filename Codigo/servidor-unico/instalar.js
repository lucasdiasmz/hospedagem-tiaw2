/* Instala as dependências de cada API (cada pasta tem as suas, e o Node procura os pacotes
   a partir da pasta de quem importa). Roda sozinho depois do "npm install" desta pasta. */
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PASTAS = [
  '../inicio/server',
  '../agenda/server',
  '../cadastro-medicamentos/server',
  '../tarefas/server',
  '../medicamentos',
  '../cuidadores',
  '../perfil-linha-do-tempo/backend',
];

for (const pasta of PASTAS) {
  const caminho = fileURLToPath(new URL(pasta, import.meta.url));
  console.log('\n== dependências de ' + pasta);
  /* só as de produção: medicamentos e cuidadores também guardam as do front-end (React, Vite) */
  execSync('npm install --omit=dev --no-audit --no-fund', {
    cwd: caminho,
    stdio: 'inherit',
    /* o perfil traz o mongodb-memory-server (modo demo): sem baixar o MongoDB na hospedagem */
    env: { ...process.env, MONGOMS_DISABLE_POSTINSTALL: '1' },
  });
}
