import path from 'path';
import { fileURLToPath } from 'url'; // Adicionado
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Correção para __dirname funcionar em módulos ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    define: {
      // Garanta que seu arquivo .env tenha a chave GEMINI_API_KEY
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'), // Aponta para a raiz (onde seus arquivos estão)
      }
    }
  };
});
