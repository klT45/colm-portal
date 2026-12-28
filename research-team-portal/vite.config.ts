import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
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
      resolve: {
        alias: {
          '@': path.resolve(__dirname, 'src'),
        }
      },
      build: {
        rollupOptions: {
          output: {
            manualChunks(id) {
              const normalizedId = id.replace(/\\/g, '/');
              if (
                normalizedId.includes('/node_modules/react/') ||
                normalizedId.includes('/node_modules/react-dom/') ||
                normalizedId.includes('/node_modules/react-router/') ||
                normalizedId.includes('/node_modules/react-router-dom/') ||
                normalizedId.includes('/node_modules/scheduler/')
              ) {
                return 'react-vendor';
              }
            }
          }
        }
      }
    };
});
