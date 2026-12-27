type Framework = 'react' | 'vue'
export type Manager = 'npm' | 'pnpm' | 'yarn' | 'bun'
export const managers: Manager[]
export const frameworks: Record<Framework, {
  name: string
  version: string
  pkg: string
  archive: string
  icons: string
}>
export function installCommand(target: Framework, manager?: Manager, options?: { local?: boolean; icons?: boolean }): string
export function componentImport(target: Framework, component: string): string
export function readManager(): Manager
export function saveManager(value: string): void
export function subscribeManager(fn: () => void): () => void
