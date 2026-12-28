import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Lido só aqui, no Node: variáveis sem o prefixo VITE_ não entram no código do navegador.
  const { API_URL = 'http://localhost:8080' } = loadEnv(mode, process.cwd(), 'API_');
  return {
    plugins: [react()],
    server: {
      // O proxy faz front e API parecerem a mesma origem, como em produção.
      // changeOrigin: false preserva o endereço do site, que a API compara com a origem da chamada.
      proxy: { '/api': { target: API_URL, changeOrigin: false } },
    },
  };
});
