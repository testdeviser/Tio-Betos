import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const src = (f) => fileURLToPath(new URL(`./src/${f}`, import.meta.url))

// npm run build         → standalone site in dist/
// npm run build:embed   → multi-file Squarespace embed in dist-embed/ (needs a static host):
//                         tio.js + tio-*.js chunks + tio.css + models/ + brand/
// npm run build:single  → ONE file, dist-single/tio.js, with CSS, models and logo baked in.
//                         Can be uploaded straight to Squarespace and loaded with a classic
//                         <script src> (no type="module", so no CORS needed).
export default defineConfig(({ mode }) => {
  const single = mode === 'single'
  const embed = mode === 'embed' || single
  return {
    // relative URLs so the standalone build works from any folder (e.g. tdcatalog.com/design/TioBetos/)
    base: embed ? '/' : './',
    plugins: [react()],
    server: { port: 5180, host: '127.0.0.1' },
    assetsInclude: ['**/*.glb'],
    resolve: {
      alias: {
        'tio-assets': src(single ? 'assets-inline.js' : 'assets-none.js'),
        'tio-css': src(single ? 'css-inline.js' : 'css-none.js'),
      },
    },
    define: {
      __EMBED__: JSON.stringify(embed),
      __SINGLE__: JSON.stringify(single),
      // changes on every build: appended to photo/model URLs so browsers fetch fresh copies after a deploy
      __BUILD_ID__: JSON.stringify(Date.now().toString(36)),
      // library mode doesn't replace this by itself; React needs it for its prod build
      ...(embed && { 'process.env.NODE_ENV': '"production"' }),
    },
    build: single
      ? {
          outDir: 'dist-single',
          emptyOutDir: true,
          copyPublicDir: false,
          cssCodeSplit: false,
          assetsInlineLimit: () => true,
          lib: { entry: 'src/main.jsx', formats: ['iife'], name: 'TioBetos', fileName: () => 'tio.js' },
          rollupOptions: { output: { inlineDynamicImports: true } },
        }
      : embed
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
