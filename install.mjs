// Shared by the website, the repository welcome page and the documentation generator.
export const frameworks = {
  react: { name: 'React', version: 'React 19', pkg: 'yuani-react', archive: 'yuani.tgz', icons: 'lucide-react' },
  vue: { name: 'Vue', version: 'Vue 3.5', pkg: 'yuani-vue', archive: 'yuani-vue.tgz', icons: 'lucide-vue-next@0.468.0' },
}
const commands = { npm: 'npm install', pnpm: 'pnpm add', yarn: 'yarn add', bun: 'bun add' }
export const managers = Object.keys(commands)

export function installCommand(target, manager = 'npm', { local = false, icons = false } = {}) {
  const sdk = frameworks[target]
  const prefix = managers.includes(manager) ? commands[manager] : commands.npm
  const archive = manager === 'yarn' ? sdk.pkg + '@file:./' + sdk.archive : './' + sdk.archive
  return prefix + ' ' + (local ? archive : sdk.pkg) + (icons ? ' ' + sdk.icons : '')
}

export function componentImport(target, component) {
  return "import { " + component + " } from '" + frameworks[target].pkg + "/ui/" + component + "'"
}

const key = 'yuani.packageManager'
const listeners = new Set()
let current = 'npm'
try {
  const saved = globalThis.window?.localStorage?.getItem(key)
  if (managers.includes(saved)) current = saved
} catch { /* Private browsing can block storage. */ }

export function readManager() {
  return current
}

function update(value) {
  if (current === value || !managers.includes(value)) return
  current = value
  for (const fn of listeners) fn()
}

export function saveManager(value) {
  if (!managers.includes(value)) return
  update(value)
  try {
    globalThis.window?.localStorage?.setItem(key, value)
  } catch { /* The selection still works in memory. */ }
}

function onStorage(event) {
  if (event.key === key) update(event.newValue ?? 'npm')
}

export function subscribeManager(fn) {
  if (!listeners.size) globalThis.addEventListener?.('storage', onStorage)
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
    if (!listeners.size) globalThis.removeEventListener?.('storage', onStorage)
  }
}
