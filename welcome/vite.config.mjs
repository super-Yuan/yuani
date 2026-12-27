import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, normalizePath } from 'vite'
import { vueModule } from '../scripts/vue-compiler.mjs'
import { siteUrl } from '../scripts/site-url.mjs'
import website from '../website.json' with { type: 'json' }
import pkg from '../package.json' with { type: 'json' }

// Compile just these two virtual modules with the SDK's Vue compiler.
// No package build is required and no files are generated in src/.
const modules = new Map(['Choice', 'Segmented'].map(name => [
  '\0welcome-vue/' + name, 'src/lib/' + name + '.tsx',
]))
export default defineConfig({
  publicDir: '../public',
  // Use one loopback address for both port detection and the printed URL.
  // localhost can otherwise reach a different app bound to the IPv4 port.
  server: { host: '127.0.0.1' },
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
    __WEBSITE__: JSON.stringify(siteUrl(website.url)),
    __VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [{
    name: 'yuani-welcome-vue',
    resolveId(id, importer) {
      if (modules.has('\0' + id)) return '\0' + id
      if (id === './native.js' && modules.has(importer)) return normalizePath(resolve('src/vue/native.js'))
    },
    load(id) {
      const src = modules.get(id)
      if (!src) return
      this.addWatchFile(resolve(src))
      return vueModule(readFileSync(src, 'utf8'), src)
    },
  }],
})
