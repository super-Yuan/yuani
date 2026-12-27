import { getCurrentInstance, inject } from 'vue'

// A provided ref participates in Vue rendering without remounting an example
// or replacing its record selection when the host language changes.
export function isEnglishSite() {
  const language = getCurrentInstance() && inject('yuani.site.language', null)
  return language
    ? language.value === 'en'
    : typeof document !== 'undefined' && document.documentElement.dataset.yuaniLocale === 'en'
}
