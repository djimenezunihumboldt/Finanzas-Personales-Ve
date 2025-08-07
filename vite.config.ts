import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
// Cambia 'nombre-repo' por el nombre real del repositorio de GitHub
const repoName = 'Finanzas-Personales-Ve'; // Cambia esto si tu repo tiene otro nombre

export default defineConfig({
  base: `/${repoName}/`,
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
