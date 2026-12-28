import { defineConfig } from 'vite';

// Deux pages : le site et l'atelier 3D. Chemins relatifs, pour marcher dans n'importe quel dossier.
export default defineConfig({
  base: './',
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: { input: { site: 'index.html', atelier: 'atelier/index.html' } },
  },
});
