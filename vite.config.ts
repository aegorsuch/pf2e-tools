import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { validateSupabaseKey } from './src/supabaseConfig.ts'

// Identifies the imported catalog: the snapshot files plus every source file the import mapping depends on,
// so installs only re-download and re-map the catalog when it can actually change.
function catalogVersion() {
  const hash = createHash('sha1')
  const seen = new Set<string>()
  const visit = (file: string) => {
    if (seen.has(file) || !existsSync(file)) return
    seen.add(file)
    const source = readFileSync(file, 'utf8')
    hash.update(file.replace(/\\/g, '/').split('/src/')[1] ?? file).update(source)
    for (const match of source.matchAll(/(?:from|import\()\s*['"](\.[^'"]+)['"]/g)) {
      const base = resolve(dirname(file), match[1])
      const target = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find(path => existsSync(path) && statSync(path).isFile())
      if (target) visit(target)
    }
  }
  visit(resolve('src/aon.ts'))
  const dataDir = resolve('public/data')
  if (existsSync(dataDir)) for (const name of readdirSync(dataDir).sort()) hash.update(name).update(readFileSync(join(dataDir, name)))
  return hash.digest('hex').slice(0, 16)
}

// Served from https://<user>.github.io/pf2e-tools/ on GitHub Pages
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_SUPABASE_')
  if (env.VITE_SUPABASE_ANON_KEY) validateSupabaseKey(env.VITE_SUPABASE_ANON_KEY)
  return {
    base: '/pf2e-tools/',
    define: { __BUILD_ID__: JSON.stringify(catalogVersion()) },
    build: { rolldownOptions: { output: { codeSplitting: { groups: [
      { name: 'pdfjs', test: /node_modules[\\/]pdfjs-dist[\\/]/ },
      { name: 'vendor', test: /node_modules[\\/](?!pdfjs-dist[\\/])/ },
    ] } } } },
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'PF2E Tools',
          short_name: 'PF2E Tools',
          display: 'standalone',
          background_color: '#1b1b1f',
          theme_color: '#7a1f1f',
          start_url: '/pf2e-tools/',
          scope: '/pf2e-tools/',
          icons: [
            { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          ],
        },
        workbox: { globPatterns: ['**/*.{js,mjs,css,html,json,svg,bcmap,pfb,ttf,wasm,icc}'], globIgnores: ['data/**'],
          runtimeCaching: [{
            urlPattern: ({ url }: { url: URL }) => url.pathname.includes('/data/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'catalog-data', expiration: { maxEntries: 30 } },
          }],
        },
      }),
    ],
  }
})
