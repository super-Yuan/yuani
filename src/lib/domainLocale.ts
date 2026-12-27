import { useYuaniLocale } from './localeContext.ts'
function recordIndex(index: number, english: boolean) { return english ? 'Record ' + (index + 1) : '第 ' + (index + 1) + ' 条记录' }

export type Translate = (label: string) => string

// Domain-specific translators also handle dynamic validation messages. Keep those
// grammars scoped to the nearest provider and out of the component's input data.
export function useDomainText(translate?: (label: string, english: boolean) => string) {
  const locale = useYuaniLocale()
  const english = /^en(?:-|$)/i.test(locale.name)
  const text: Translate = (label) => {
    if (Object.hasOwn(locale.messages, label)) return locale.t(label)
    return translate ? translate(label, english) : locale.t(label)
  }
  return {
    english,
    text,
    recordIndex: (index: number) => recordIndex(index, english),
  }
}
