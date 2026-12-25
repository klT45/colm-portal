import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const proxy = {
      '/api': {
        target: 'http://localhost:8005',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:8005',
        changeOrigin: true,
      },
      '/visualization': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/visualization/, '')
      }
    };

    return {
      base: mode === 'production' ? '/' : './',
      server: {
        port: 3005,
        host: '0.0.0.0',
        allowedHosts: true,
        proxy
      },
      preview: {
        port: 3005,
        host: '0.0.0.0',
        allowedHosts: true,
        proxy
      },
      publicDir: 'static',
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, 'src'),
        }
      }
    };
});
