import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@ds/preferencias.js';
import '@ds/acessamob.css';
import './boas-vindas.css';
import './vincular.css';
import App from './App.jsx';
import { acordarServidor } from '@ds/navegacao.js';

acordarServidor();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
