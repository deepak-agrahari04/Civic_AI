import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    // Raise the warning threshold slightly while chunks are split
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        manualChunks: {
          // React core — loaded on every page
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          // Charting library — only admin/authority analytics pages
          'vendor-charts': ['recharts'],
          // Map libraries — only map pages
          'vendor-map': ['leaflet', 'react-leaflet'],
          // Icon library
          'vendor-icons': ['lucide-react'],
          // HTTP client
          'vendor-http': ['axios'],
        },
      },
    },
  },
});
