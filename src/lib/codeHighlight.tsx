import type { ReactNode } from 'react'
import type { CodeLanguage } from './CodeEditor.tsx'

const keywords = new Set(
  'async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new of return static switch throw try typeof var void while yield'.split(
    ' ',
  ),
)
// Color only the recognizable tokens. Text is always a React child; a snippet
// is never interpreted as markup, applied as a style or passed to a JS runtime.
export function highlight(text: string, language: CodeLanguage) {
  if (language === 'plaintext' || text.length > 64000) return text
  const pattern =
    language === 'html'
      ? /<!--[\s\S]*?(?:-->|$)|<\/?[a-zA-Z][\w:-]*|\/?>|"[^"]*"?|'[^']*'?|[\w:-]+/g
      : /\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|\x60(?:[^\x60\\]|\\.)*\x60?|#[\da-fA-F]+|[a-zA-Z_$][\w$-]*|\d+(?:\.\d+)?(?:px|rem|em|%|s)?/g
  const result: ReactNode[] = []
  let cursor = 0
  for (const match of text.matchAll(pattern)) {
    const token = match[0]
    const start = match.index
    const end = start + token.length
    let color: string
    if (/^(?:<!--|\/\/|\/\*)/.test(token)) color = 'comment'
    else if (/^["'\x60]/.test(token))
      color = language === 'json' && /^\s*:/.test(text.slice(end)) ? 'field' : 'string'
    else if (language === 'html') {
      if (/^(?:<|\/?>)/.test(token)) color = 'keyword'
      else if (/^\s*=/.test(text.slice(end))) color = 'field'
      else continue
    } else if (/^[#\d]/.test(token) || /^(true|false|null|undefined)$/.test(token)) color = 'number'
    else if (language === 'css') color = text[end] === ':' ? 'field' : 'keyword'
    else if (keywords.has(token)) color = 'keyword'
    else if (text[end] === '(') color = 'field'
    else continue
    if (start > cursor) result.push(text.slice(cursor, start))
    result.push(
      <span key={start} data-token={color}>
        {token}
      </span>,
    )
    cursor = end
  }
  if (cursor < text.length) result.push(text.slice(cursor))
  return result
}
