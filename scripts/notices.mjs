import { readFileSync } from 'node:fs'
const read = (name) => readFileSync(name, 'utf8')
export const vueLicenses = ['vue', 'dompurify', 'lucide-vue-next', 'marked', 'pdfjs-dist', 'zod']
  .map((pkg) => pkg + '\n' + read('node_modules/' + pkg + '/LICENSE'))
  .concat(
    read('node_modules/qrcode-generator/dist/qrcode.js').split('\n').slice(0, 16).join('\n'),
    read('docs/qr-code-license.txt'),
  )
  .join('\n\n')
export const licenses = [
  '@fontsource-variable/inter',
  '@fontsource-variable/noto-sans-sc',
  'react',
  'react-dom',
  'vue',
  'scheduler',
  'lucide-react',
  'qrcode.react',
  'fflate',
  'marked',
  'pdfjs-dist',
  'zod',
]
  .map((pkg) => pkg + '\n' + read('node_modules/' + pkg + '/LICENSE'))
  .concat(vueLicenses)
  .join('\n\n')
