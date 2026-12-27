import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import postcss from 'postcss'

// Partition the most widely shared sheets. Full CSS entry points are unchanged.
// A shared rule (including :is selectors) remains intact, in its original order,
// and has a single URL even when Button, Sender and Table are imported together.
const profiles = {
  Button: {
    primitives: /\.yuani-button\b/,
    actions: /\.yuani-button-group\b/,
    controlModes: /yuani-button/,
    'action-menu': /\.yuani-(?:action|dropdown|branch|button)\b/,
  },
  Sender: {
    primitives: /\.yuani-(?:input|field)\b/,
    'text-fields': /\.yuani-textarea\b/,
    'ai-motion': /data-yuani-ai(?!="(?!link"))|yuani-ai-link|yuani-ai-region/,
  },
  Table: {
    primitives: /\.yuani-(?:button|checkbox|field|input|select|list)\b/,
    'action-menu': /\.yuani-(?:action|popconfirm|popover)\b/,
    'calendar-popover': /\.yuani-popover\b/,
    'virtual-context': /\.yuani-v(?:irtual-table|table)\b/,
    'split-scroll': /\.yuani-scrollbar\b/,
  },
}
const buckets = new Map()
for (const [name, rules] of Object.entries(profiles)) {
  for (const [sheet, pattern] of Object.entries(rules)) {
    if (!buckets.has(sheet)) buckets.set(sheet, new Map())
    buckets.get(sheet).set(name, pattern)
  }
}

// A media/supports block stays whole; if any child matches, keep the whole
// block. Motion overrides and forced-colors fallbacks must travel with it.
function match(node, pattern) {
  if (node.type === 'rule') return pattern.test(node.selector)
  if (node.type !== 'atrule') return true
  if (node.name === 'keyframes') return true
  return !node.nodes || node.nodes.some((child) => match(child, pattern))
}

export function splitSheets(lib) {
  const sheets = new Map()
  for (const [sheet, filters] of buckets) {
    const file = sheet + '.css'
    const css = postcss.parse(readFileSync(join(lib, file), 'utf8'))
    const parts = []
    for (const node of css.nodes) {
      if (node.type === 'comment') continue
      const names = [...filters.keys()].filter((name) => match(node, filters.get(name)))
      const key = names.join(' ')
      if (key !== parts.at(-1)?.key)
        parts.push({ key, names, path: 'leaf-' + sheet + '-' + parts.length + '.css', rules: [] })
      parts.at(-1).rules.push(node.toString())
    }
    for (const part of parts) writeFileSync(join(lib, part.path), part.rules.join('\n') + '\n')
    sheets.set(file, { filters, parts })
  }
  return (file, component) => {
    const sheet = sheets.get(file)
    if (!sheet) return [file]
    const parts = sheet.parts.filter(
      (part) => !sheet.filters.has(component) || part.names.includes(component),
    )
    if (!parts.length) throw Error('No CSS rules matched ' + component + ' in ' + file)
    return parts.map((part) => part.path)
  }
}
