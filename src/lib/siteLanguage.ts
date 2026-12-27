// Website previews opt in explicitly. A host application's document language
// alone must not silently rewrite a downloaded library's labels or records.
export function isEnglishSite(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.yuaniLocale === 'en'
}
