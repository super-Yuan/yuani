import { existsSync, realpathSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Never mix generated modules from an older library build into a new package.
const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)))
for (const dir of ['dist/sdk', 'dist/react-package', 'dist/vue-sdk', 'output/vue-native']) {
  const path = resolve(root, dir)
  if (!existsSync(path)) continue
  if (realpathSync(path) !== path) throw Error('Refusing to clean a redirected build directory: ' + dir)
  rmSync(path, { recursive: true })
}
