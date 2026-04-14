import { defineConfig } from 'vite';

export default defineConfig({
  // Permite que la app cargue rutas mediante file:// de Electron nativo en lugar de fallar
  base: './'
});
