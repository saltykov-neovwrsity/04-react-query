import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import movies from './api/movies.ts';

export default defineConfig(({ mode }) => {
  const registerMovieApi = (server: {
    middlewares: import('vite').Connect.Server;
  }) => {
    const { TMDB_TOKEN } = loadEnv(mode, process.cwd(), 'TMDB_');
    if (TMDB_TOKEN) {
      process.env.TMDB_TOKEN = TMDB_TOKEN;
    }
    server.middlewares.use('/api/movies', movies);
  };

  return {
    plugins: [
      react(),
      {
        name: 'local-movie-api',
        configureServer: registerMovieApi,
        configurePreviewServer: registerMovieApi,
      },
    ],
  };
});
