import { createContext, createElement, useContext, type ReactNode } from 'react'
import type { LocaleFormatter } from './localeCore.ts'
import { fallbackLocale } from './localeSite.ts'
export { setSiteTranslator } from './localeSite.ts'

const scope = /* @__PURE__ */ createContext<LocaleFormatter | null>(null)
export function useYuaniLocale(): LocaleFormatter {
  return useContext(scope) ?? fallbackLocale()
}
export function LocaleScope({ value, children }: { value: LocaleFormatter; children?: ReactNode }) {
  return createElement(scope.Provider, { value }, children)
}
