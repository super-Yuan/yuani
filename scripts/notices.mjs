import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const read = (file) => readFileSync(file, 'utf8')
const require = createRequire(import.meta.url)
// Use the dependency actually resolved by this build, including hoisted installs.
function fromPackage(pkg, file) {
  const dir = require.resolve.paths(pkg).find((dir) => existsSync(join(dir, pkg, 'package.json')))
  if (!dir) throw Error('Missing dependency: ' + pkg)
  return read(join(dir, pkg, file))
}
const shared = ['dompurify', 'fflate', 'marked', 'pdfjs-dist', 'zod']
function notices(packages) {
  return [...packages, ...shared].map((pkg) => pkg + '\n' + fromPackage(pkg, 'LICENSE'))
}
export const vueLicenses = [
  ...notices(['vue', 'lucide-vue-next']),
  fromPackage('qrcode-generator','dist/qrcode.js').split('\n').slice(0, 16).join('\n'),
  read('LICENSE').slice(read('LICENSE').indexOf('Permission is hereby granted')),
].join('\n\n')
export const licenses = notices([
  'react', 'react-dom', 'scheduler', 'lucide-react', 'qrcode.react',
]).concat(read('docs/qr-code-license.txt')).join('\n\n')
