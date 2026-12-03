import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages serves the app from /dnd-character-creator/; dev stays at /.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/dnd-character-creator/' : '/',
  plugins: [react(), tailwindcss()],
}));
