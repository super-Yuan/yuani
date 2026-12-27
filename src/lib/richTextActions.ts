// The host restores the editor's selection before running a command and commits
// the result as a single history entry, including multi-cell / replace-all edits.
function selectionRange(root: HTMLElement) {
  const selection = root.ownerDocument.getSelection()
  if (!root.isContentEditable || !selection?.rangeCount) return
  const range = selection.getRangeAt(0)
  if (root.contains(range.commonAncestorContainer)) return range
}

function ancestor(root: HTMLElement, selector: string) {
  const node = selectionRange(root)?.commonAncestorContainer
  const element = node?.nodeType === 1 ? (node as Element) : node?.parentElement
  const match = element?.closest(selector)
  return match && root.contains(match) ? match : null
}

// Only for trusted markup constructed by the editor. Never use clipboard HTML.
export function insertRichHtml(root: HTMLElement, html: string): boolean {
  const range = selectionRange(root)
  if (!range || !html) return false
  const doc = root.ownerDocument
  if (doc.execCommand?.('insertHTML', false, html)) return true
  const fragment = range.createContextualFragment(html)
  const end = fragment.lastChild
  if (!end) return false
  range.deleteContents()
  range.insertNode(fragment)
  range.setStartAfter(end)
  range.collapse(true)
  return true
}

export function setRichLink(root: HTMLElement, href: string, text: string): boolean {
  const range = selectionRange(root)
  if (!range || !href) return false
  const doc = root.ownerDocument
  const current = ancestor(root, 'a')
  if (current) {
    current.setAttribute('href', href)
    if (text && text !== current.textContent) current.textContent = text
    range.setStartAfter(current)
    range.collapse(true)
    return true
  }
  const selected = range.toString()
  // Let the browser preserve inline formatting across an existing selection.
  if (selected && (!text || text === selected) && doc.execCommand?.('createLink', false, href)) {
    doc.getSelection()?.collapseToEnd()
    return true
  }
  const link = doc.createElement('a')
  link.setAttribute('href', href)
  link.textContent = text || selected || href
  return insertRichHtml(root, link.outerHTML)
}

export function insertRichImage(root: HTMLElement, src: string, alt: string): boolean {
  if (!src) return false
  const image = root.ownerDocument.createElement('img')
  image.setAttribute('src', src)
  image.alt = alt
  return insertRichHtml(root, image.outerHTML)
}

export function insertRichTable(root: HTMLElement, rows: number, cols: number): boolean {
  if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 1 || cols < 1 || rows * cols > 10000)
    return false
  if (ancestor(root, 'table')) return false
  const head = '<th><br></th>'.repeat(cols)
  const body = '<tr>' + '<td><br></td>'.repeat(cols) + '</tr>'
  const html =
    '<table><thead><tr>' + head + '</tr></thead><tbody>' + body.repeat(rows - 1) + '</tbody></table>'
  const previous = new Set(root.querySelectorAll('table'))
  if (!insertRichHtml(root, html)) return false
  const table = Array.from(root.querySelectorAll('table')).find((node) => !previous.has(node))
  if (!table) return false
  // Make it possible to leave a terminal table and continue writing.
  if (!table.nextSibling) table.insertAdjacentHTML('afterend', '<p><br></p>')
  root.ownerDocument.getSelection()?.collapse(table.rows[0].cells[0], 0)
  return true
}

type TableEdit = 'addRow' | 'removeRow' | 'addColumn' | 'removeColumn' | 'removeTable'

export function editRichTable(root: HTMLElement, op: TableEdit): boolean {
  const cell = ancestor(root, 'td,th') as HTMLTableCellElement | null
  const row = cell?.closest('tr')
  const table = row?.closest('table')
  if (!cell || !row || !table || !root.contains(table)) return false
  const doc = root.ownerDocument
  const selection = doc.getSelection()
  const rows = Array.from(table.rows)
  let y = row.rowIndex
  let x = cell.cellIndex
  if (
    op === 'removeTable' ||
    (op === 'removeRow' && rows.length === 1) ||
    (op === 'removeColumn' && rows.every((r) => r.cells.length <= 1))
  ) {
    const paragraph = doc.createElement('p')
    paragraph.append(doc.createElement('br'))
    table.replaceWith(paragraph)
    selection?.collapse(paragraph, 0)
    return true
  }
  if (op === 'addRow') {
    const next =
      row.parentElement?.tagName === 'THEAD'
        ? (table.tBodies[0] ?? table.createTBody()).insertRow(0)
        : table.insertRow(y + 1)
    for (let i = 0; i < row.cells.length; i++) next.insertCell().append(doc.createElement('br'))
    y = next.rowIndex
  } else if (op === 'removeRow') {
    const section = row.parentElement
    row.remove()
    if (section && section !== table && !section.children.length) section.remove()
    y = Math.min(y, table.rows.length - 1)
  } else if (op === 'addColumn') {
    for (const r of rows) {
      const item = doc.createElement(r.cells[x]?.tagName === 'TH' ? 'th' : 'td')
      item.append(doc.createElement('br'))
      r.insertBefore(item, r.cells[x + 1] ?? null)
    }
    x++
  } else if (op === 'removeColumn') {
    for (const r of rows) r.cells[x]?.remove()
  } else return false
  const target = table.rows[y]
  selection?.collapse(target.cells[Math.min(x, target.cells.length - 1)] ?? target, 0)
  return true
}

// Search inline runs together, while treating paragraphs, cells and explicit
// line breaks as boundaries. Map UTF-16 indices back to the original text nodes.
function eachMatch(
  root: HTMLElement,
  term: string,
  visit: (nodes: Text[], start: number, end: number) => void,
) {
  if (!term) return
  const doc = root.ownerDocument
  const needle = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu')
  const parts: { node: Text; start: number }[] = []
  let text = ''
  function flush() {
    let i = 0
    for (const hit of text.matchAll(needle)) {
      const start = hit.index!
      const end = start + hit[0].length
      while (parts[i + 1]?.start <= start) i++
      const first = i
      while (parts[i + 1]?.start < end) i++
      visit(
        parts.slice(first, i + 1).map((part) => part.node),
        start - parts[first].start,
        end - parts[i].start,
      )
    }
    text = ''
    parts.length = 0
  }
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
  let block: Element | null | undefined
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === 1) {
      if (/^(BR|IMG|HR)$/.test(node.nodeName)) flush()
      continue
    }
    const next = node.parentElement?.closest('p,div,h1,h2,h3,h4,li,blockquote,pre,th,td')
    if (next !== block) flush()
    block = next
    const part = node as Text
    if (!part.length) continue
    parts.push({ node: part, start: text.length })
    text += part.data
  }
  flush()
}

export function findRichText(root: HTMLElement, term: string, index = 0) {
  // Keep an exact count without creating a live DOM Range for every occurrence.
  let total = 0
  let current: Range | undefined
  const others: Range[] = []
  eachMatch(root, term, (nodes, start, end) => {
    const selected = total++ === index
    if (!selected && others.length >= 500) return
    const range = root.ownerDocument.createRange()
    range.setStart(nodes[0], start)
    range.setEnd(nodes[nodes.length - 1], end)
    if (selected) current = range
    else others.push(range)
  })
  return { total, current, others }
}

export function replaceRichText(
  root: HTMLElement,
  term: string,
  replacement: string,
  index: number | 'all',
): number {
  if (!root.isContentEditable) return 0
  // A live Range per hit would make every DOM write update all other hits.
  // Compose each text node once, inheriting the first character's formatting.
  const edits = new Map<Text, { text: string; offset: number }>()
  let ordinal = 0
  let count = 0
  let caret: [Text, number] | undefined
  eachMatch(root, term, (nodes, start, end) => {
    if (index !== 'all' && ordinal++ !== index) return
    count++
    nodes.forEach((node, i) => {
      const edit = edits.get(node) ?? { text: '', offset: 0 }
      if (!i) {
        edit.text += node.data.slice(edit.offset, start) + replacement
        caret ??= [node, edit.text.length]
      }
      edit.offset = i === nodes.length - 1 ? end : node.length
      edits.set(node, edit)
    })
  })
  for (const [node, edit] of edits) node.data = edit.text + node.data.slice(edit.offset)
  if (caret) root.ownerDocument.getSelection()?.collapse(...caret)
  return count
}
