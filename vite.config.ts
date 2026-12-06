import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const basePath = (process.env.BASE_PATH || '').replace(/\/$/, '') as '' | `/${string}`;

export default defineConfig({
  define: {
    'import.meta.env.VITE_BASE_PATH': JSON.stringify(basePath)
  },
  plugins: [
    tailwindcss(),
    sveltekit({
      paths: {
        base: basePath,
        relative: false
      },
      adapter: adapter({
        pages: 'build',
        assets: 'build',
        fallback: 'index.html'
      })
    })
  ],
  optimizeDeps: {
    include: ['@lucide/svelte', 'leaflet', 'echarts/core']
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'zrender', test: /node_modules[\\/]zrender/ },
            { name: 'echarts-charts', test: /node_modules[\\/]echarts[\\/]lib[\\/](chart|component)/ },
            { name: 'echarts-core', test: /node_modules[\\/]echarts/ },
            { name: 'leaflet', test: /node_modules[\\/]leaflet/ }
          ]
        }
      }
    }
  }
});
