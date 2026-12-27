import { inject, getCurrentInstance } from 'vue'
import { fallbackLocale } from './localeSite.js'
export { setSiteTranslator } from './localeSite.js'

export const localeKey = Symbol('yuani-locale')
export function useYuaniLocale() {
  const current = getCurrentInstance()
  const scope = current && inject(localeKey, null)
  const language = current && inject('yuani.site.language', null)
  const read = () => {
    if (scope) return scope.value
    // Let the site refresh fallback labels in place without discarding edits.
    if (language) void language.value
    return fallbackLocale()
  }
  return {
    get name() {
      return read().name
    },
    get dir() {
      return read().dir
    },
    get firstDayOfWeek() {
      return read().firstDayOfWeek
    },
    get timeZone() {
      return read().timeZone
    },
    get currency() {
      return read().currency
    },
    get messages() {
      return read().messages
    },
    t: (...args) => read().t(...args),
    formatDate: (...args) => read().formatDate(...args),
    formatNumber: (...args) => read().formatNumber(...args),
    formatCurrency: (...args) => read().formatCurrency(...args),
  }
}
