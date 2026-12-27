import { createFormatter, interpolate, type LocaleFormatter } from './localeCore.ts'
import { zhCN } from './localeZhCN.ts'

// Optional documentation-site bridge. Standalone SDK installs never register a
// translator or ship the documentation dictionary. Provider values are scoped
// to the rendering tree, so server requests do not share a selected language.
const chinese = /* @__PURE__ */ createFormatter(zhCN)
let readSite: (() => LocaleFormatter) | undefined
export function setSiteTranslator(translate: (value: string) => string, isEnglish: () => boolean) {
  const english = createFormatter({ name: 'en-US', firstDayOfWeek: 0, currency: 'USD' })
  english.t = (text, values) => interpolate(translate(text), values)
  readSite = () => (isEnglish() ? english : chinese)
}
export function fallbackLocale() {
  return readSite?.() ?? chinese
}
