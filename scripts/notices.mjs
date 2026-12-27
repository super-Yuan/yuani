import { readFileSync } from 'node:fs'

const read = (file) => readFileSync(file, 'utf8')
const shared = ['dompurify', 'fflate', 'marked', 'pdfjs-dist', 'zod']
function notices(packages) {
  return [...packages, ...shared].map((pkg) => pkg + '\n' + read('node_modules/' + pkg + '/LICENSE'))
}
export const vueLicenses = [
  ...notices(['vue', 'lucide-vue-next']),
  read('node_modules/qrcode-generator/dist/qrcode.js').split('\n').slice(0, 16).join('\n'),
  read('docs/qr-code-license.txt'),
].join('\n\n')
export const licenses = notices([
  'react', 'react-dom', 'scheduler', 'lucide-react', 'qrcode.react',
]).join('\n\n')
