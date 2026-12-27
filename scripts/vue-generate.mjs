import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { vueModule } from './vue-compiler.mjs'

// Compile library modules only. Prefer the native Vue implementation when present.
const read = (file) => readFileSync(file, 'utf8')
for (const dir of ['lib', 'studio']) {
  const dest = 'output/vue-native/' + dir
  mkdirSync(dest, { recursive: true })
  for (const file of readdirSync('src/' + dir)) {
    if (!/\.tsx?$/.test(file) || /\.(test|d)\.ts$/.test(file)) continue
    if (dir === 'studio' && file !== 'controlDocs.ts') continue
    const name = file.replace(/\.tsx?$/, '.js')
    const src = 'src/' + dir + '/' + file
    if (dir === 'lib' && existsSync('src/vue/' + name)) continue
    writeFileSync(dest + '/' + name, vueModule(read(src), src))
  }
}
for (const name of readdirSync('src/vue').filter((file) => file.endsWith('.js'))) {
  writeFileSync('output/vue-native/lib/' + name, read('src/vue/' + name))
}
