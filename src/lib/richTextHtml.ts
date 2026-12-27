import createDOMPurify from 'dompurify'

// Only emit the editor's own formatting vocabulary. This also runs during SSR.
const tags = new Set(
  'p br div b i u s strong em strike del h1 h2 h3 h4 ul ol li blockquote hr sub sup pre code mark span font a table thead tbody tfoot tr th td img'.split(
    ' ',
  ),
)
const voidTags = new Set(['br', 'hr', 'img'])
const blockTags = new Set('p div h1 h2 h3 h4 ul ol blockquote hr pre table'.split(' '))
const imageBytes = 2 * 1024 * 1024
const purifier = typeof window !== 'undefined' ? createDOMPurify(window) : undefined
const policy = {
  ALLOWED_TAGS: [...tags],
  ALLOWED_ATTR: ['color', 'align', 'size', 'face', 'style', 'href', 'target', 'rel', 'src', 'alt'],
  ALLOW_ARIA_ATTR: false,
  ALLOW_DATA_ATTR: false,
  ALLOW_UNKNOWN_PROTOCOLS: false,
}
export const richHtmlLimit = 8 * 1024 * 1024
export const richLimitMessage = '无法渲染此内容。请限制在 838 万字符和 2 万个标签以内。'
export function exceedsRichBudget(raw: string) {
  if (raw.length > richHtmlLimit) return true
  // Bound token allocation even for incomplete markup. Inline raster data contains no brackets.
  let delimiters = 0
  for (let i = 0; i < raw.length; i++) {
    const c = raw.charCodeAt(i)
    if ((c === 60 || c === 62) && ++delimiters > 40000) return true
  }
  return false
}

export function richLinkUrl(value: string): string | undefined {
  const input = value.trim()
  if (input.length > 4096) return
  if (!/^(?:https?:\/\/|mailto:)/i.test(input) || /[\u0000-\u001f\u007f\\]/.test(input)) return
  try {
    const url = new URL(input)
    if (url.protocol === 'mailto:') {
      if (!/^[^\s/@]+@[^\s/@]+$/.test(url.pathname) || /%0[ad]/i.test(input)) return
    } else if (!url.hostname || url.username || url.password) return
    return url.href
  } catch {
    return
  }
}

export function richImageUrl(value: string): string | undefined {
  const prefix = /^data:image\/(png|jpeg|gif|webp);base64,/i.exec(value)
  if (!prefix) return
  const data = value.slice(prefix[0].length)
  const size = (data.length / 4) * 3 - (data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0)
  if (size > imageBytes || size < 12 || data.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return
  // A data URL's declared type comes from the file picker, not the file bytes.
  const type = prefix[1].toLowerCase()
  const header = atob(data.slice(0, 16))
  if (
    (type === 'png' && header.startsWith('\x89PNG\r\n\x1a\n')) ||
    (type === 'jpeg' && header.startsWith('\xff\xd8\xff')) ||
    (type === 'gif' && /^GIF8[79]a/.test(header)) ||
    (type === 'webp' && header.startsWith('RIFF') && header.slice(8) === 'WEBP')
  )
    return 'data:image/' + type + ';base64,' + data
}

const align = /^(?:left|center|right|justify|start|end)$/
function color(value: string) {
  if (/^#(?:[a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})$/i.test(value)) return true
  const m = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(?:1|0|0?\.\d+)\s*)?\)$/i.exec(
    value,
  )
  return !!m && m.slice(1).every((n) => Number(n) <= 255)
}
function family(value: string) {
  return (
    value.length <= 180 && value.split(',').every((name) => /^(['"]?)[\p{L}\d _-]+\1$/u.test(name.trim()))
  )
}
function styleValue(name: string, key: string, value: string) {
  if (value.length > 180) return false
  switch (key) {
    case 'color':
    case 'background-color':
      return color(value)
    case 'text-align':
      return align.test(value)
    case 'vertical-align':
      return /^(?:super|sub|baseline|middle|top|bottom)$/.test(value)
    case 'font-family':
      return family(value)
    case 'font-weight':
      return /^(?:[1-9]00|bold|normal)$/.test(value)
    case 'font-style':
      return /^(?:italic|oblique|normal)$/.test(value)
    case 'font-size':
      return /^(?:(?:[89]|[1-9]\d)px|(?:xx?-)?(?:small|large)|medium|xxx-large)$/.test(value)
    case 'line-height':
      return /^(?:[12](?:\.\d+)?|3)$/.test(value)
    case 'text-decoration':
    case 'text-decoration-line':
      return /^(?:none|(?:underline|line-through|overline)(?: (?:underline|line-through|overline)){0,2})$/.test(
        value,
      )
    case 'list-style-type':
      return /^(?:disc|circle|square|decimal|(?:lower|upper)-(?:alpha|roman))$/.test(value)
    // Chrome represents indent as a blockquote with a fixed inset, not a quotation.
    case 'margin':
      return name === 'blockquote' && /^(?:0(?:px)? ){3}40px$/.test(value)
    case 'border':
      return name === 'blockquote' && value === 'none'
    case 'padding':
      return name === 'blockquote' && /^0(?:px)?$/.test(value)
    default:
      return false
  }
}
function cleanStyle(name: string, raw: string) {
  const result = new Map<string, string>()
  for (const item of raw.split(';')) {
    const colon = item.indexOf(':')
    if (colon < 1) continue
    const key = item.slice(0, colon).trim().toLowerCase()
    const value = item.slice(colon + 1).trim()
    if (styleValue(name, key, value)) result.set(key, value)
  }
  return [...result].map(([key, value]) => key + ': ' + value + ';').join(' ')
}

// Decode only entities written by our serializer and the browser, and always
// re-escape values at the attribute boundary, including literal ampersands.
const entities: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  '#39': "'",
  '#x27': "'",
}
function attr(name: string, value: string) {
  return (
    ' ' +
    name +
    '="' +
    value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;') +
    '"'
  )
}
function opening(name: string, source: string) {
  if (!source && name !== 'img') return '<' + name + '>'
  const attrs = new Map<string, string>()
  const pattern = /\s+([^\s=/'"<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s<>"']+)))?/gy
  for (let match; (match = pattern.exec(source)); ) {
    const key = match[1].toLowerCase()
    if (attrs.has(key) || !/^(?:href|src|alt|color|size|face|align|style)$/.test(key)) continue
    const raw = match[2] ?? match[3] ?? match[4] ?? ''
    attrs.set(
      key,
      raw.replace(/&(amp|lt|gt|quot|apos|#39|#x27);/gi, (_, key: string) => entities[key.toLowerCase()]),
    )
  }
  const read = (key: string) => attrs.get(key) ?? ''
  let result = '<' + name
  if (name === 'img') {
    const src = richImageUrl(read('src'))
    return src ? result + attr('src', src) + attr('alt', read('alt')) + '>' : ''
  }
  if (name === 'a') {
    const href = richLinkUrl(read('href'))
    if (href) result += attr('href', href) + ' target="_blank" rel="noopener noreferrer"'
  }
  if (name === 'font') {
    if (color(read('color'))) result += attr('color', read('color'))
    if (/^[1-7]$/.test(read('size'))) result += attr('size', read('size'))
    if (family(read('face'))) result += attr('face', read('face'))
  }
  if (align.test(read('align'))) result += attr('align', read('align'))
  const style = cleanStyle(name, read('style'))
  if (style) result += attr('style', style)
  return result + '>'
}

export function cleanRichText(input: string, allowImages = true): string {
  if (exceedsRichBudget(input)) return ''
  const html: string[] = []
  const stack: string[] = []
  const closeTo = (length: number) => {
    while (stack.length > length) html.push('</' + stack.pop() + '>')
  }
  // Read quoted values as whole tokens. In particular, '<' or '>' in image alt
  // text must never open a tag, or terminate the surrounding attribute list.
  const tokens = /<!--|<(\/?)([a-z][a-z0-9-]*)(?=[\s/>])|[<>]/gi
  const boundary = /[<>"']/g
  let start = 0
  for (let token; (token = tokens.exec(input)); ) {
    if (start < token.index) html.push(input.slice(start, token.index))
    start = tokens.lastIndex
    if (token[0] === '<!--') {
      const end = input.indexOf('-->', start)
      start = tokens.lastIndex = end < 0 ? input.length : end + 3
      continue
    }
    if (!token[2]) {
      html.push(token[0] === '<' ? '&lt;' : '&gt;')
      continue
    }
    boundary.lastIndex = start
    let end
    while ((end = boundary.exec(input)) && (end[0] === '"' || end[0] === "'")) {
      const quote = input.indexOf(end[0], boundary.lastIndex)
      boundary.lastIndex = quote < 0 ? input.length : quote + 1
    }
    if (!end || end[0] !== '>') {
      const pos = end?.index ?? input.length
      html.push(input.slice(token.index, pos).replaceAll('<', '&lt;').replaceAll('>', '&gt;'))
      start = tokens.lastIndex = pos
      continue
    }
    const raw = input.slice(start, end.index)
    start = tokens.lastIndex = boundary.lastIndex
    const name = token[2].toLowerCase()
    if (!token[1] && (name === 'script' || name === 'style')) {
      const until = new RegExp('</' + name + '\\s*>', 'ig')
      until.lastIndex = start
      start = tokens.lastIndex = until.test(input) ? until.lastIndex : input.length
    } else if (tags.has(name) && (name !== 'img' || allowImages)) {
      if (token[1]) {
        const index = stack.lastIndexOf(name)
        if (index >= 0) closeTo(index)
      } else if (stack.length < 64) {
        // Native list insertion can leave <p><ol>…</ol></p>. HTML parsers
        // otherwise add empty paragraphs on both sides when loading it again.
        if (stack.at(-1) === 'p' && blockTags.has(name)) {
          if (html.at(-1) === '<p>') {
            html.pop()
            stack.pop()
          } else closeTo(stack.length - 1)
        }
        html.push(opening(name, raw))
        if (!voidTags.has(name)) stack.push(name)
      }
    }
  }
  html.push(input.slice(start))
  closeTo(0)
  // The shared serializer limits attributes, URL schemes, images and CSS before
  // any browser parsing. Independently sanitize the result at the DOM boundary.
  const safe = html.join('')
  if (exceedsRichBudget(safe)) return ''
  if (!purifier) return safe
  if (!purifier.isSupported) return ''
  const result = purifier.sanitize(safe, policy)
  return exceedsRichBudget(result) ? '' : result
}
