import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const resolvePath = (rel: string) => decodeURIComponent(new URL(rel, import.meta.url).pathname);

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      adapter: adapter({
        pages: 'build',
        assets: 'build',
        fallback: 'index.html'
      })
    })
  ],
  resolve: {
    alias: {
      '@vexa/tokens': resolvePath('./src/lib/core/tokens/index.ts'),
      '@vexa/mock-data': resolvePath('./src/lib/core/mock-data/index.ts'),
      '@vexa/sdk': resolvePath('./src/lib/core/sdk/index.ts')
    }
  },
  optimizeDeps: {
    include: ['@lucide/svelte', 'leaflet', 'echarts/core']
  },
  build: {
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
