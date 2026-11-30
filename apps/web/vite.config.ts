/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // En développement, l'API est servie sous la même origine : les cookies de session fonctionnent sans CORS.
    proxy: {
      '/api': process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:3000',
    },
  },
  build: {
    // Le plus gros fichier (KaTeX + coloration du code, ~190 Ko compressés) n'est chargé
    // que sur les pages de leçon, à la demande.
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        // Bibliothèques stables dans leur propre fichier : mises en cache d'une version à l'autre.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router', '@tanstack/react-query'],
          forms: ['zod', 'react-hook-form', '@hookform/resolvers'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
});
