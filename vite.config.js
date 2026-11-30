import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// npm run build        → standalone site in dist/
// npm run build:embed  → Squarespace embed in dist-embed/:
//   tio.js (entry) + chunks/ + tio.css + models/ + brand/
export default defineConfig(({ mode }) => {
  const embed = mode === 'embed'
  return {
    plugins: [react()],
    server: { port: 5180, host: '127.0.0.1' },
    define: {
      __EMBED__: JSON.stringify(embed),
      // library mode doesn't replace this by itself; React needs it for its prod build
      ...(embed && { 'process.env.NODE_ENV': '"production"' }),
    },
    build: embed
      ? {
          outDir: 'dist-embed',
          emptyOutDir: true,
          cssCodeSplit: false,
          lib: { entry: 'src/main.jsx', formats: ['es'], fileName: () => 'tio.js' },
          rollupOptions: {
            output: {
              // keep every JS file beside tio.js: config.js derives the asset folder from its own URL
              chunkFileNames: 'tio-[name]-[hash].js',
              assetFileNames: (a) => (a.name?.endsWith('.css') ? 'tio.css' : 'assets/[name]-[hash][extname]'),
            },
          },
        }
      : {},
  }
})
