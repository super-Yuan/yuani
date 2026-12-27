export type JsonEntry = {
  path: string
  parent?: string
  key: string
  value: unknown
  depth: number
  position: number
  count: number
  kind: 'array' | 'object' | 'string' | 'number' | 'boolean' | 'null'
  text: string
}

export function inspectJson(value: unknown): { items: JsonEntry[]; error?: string } {
  const items: JsonEntry[] = []
  const ancestors = new Set<object>()
  let characters = 0
  const large = '数据超过 2,000 个节点、24 层或 20 万字符，请缩小查看范围。'
  function visit(current: unknown, key: string, parent?: JsonEntry) {
    const depth = parent ? parent.depth + 1 : 0
    characters +=
      (parent?.kind === 'object' ? key.length : 0) + (typeof current === 'string' ? current.length : 0)
    if (items.length >= 2000 || depth > 24 || characters > 200000) throw Error(large)
    if (key.length > 1024) throw Error('单个键名最多 1,024 字符。')
    const kind = current === null ? 'null' : Array.isArray(current) ? 'array' : typeof current
    if (
      !['array', 'object', 'string', 'number', 'boolean', 'null'].includes(kind) ||
      (kind === 'number' && !Number.isFinite(current))
    )
      throw Error('数据包含无法用 JSON 表示的值。')
    const entry: JsonEntry = {
      key,
      depth,
      value: current,
      kind: kind as JsonEntry['kind'],
      parent: parent?.path,
      path: parent ? parent.path + '/' + key.replaceAll('~', '~0').replaceAll('/', '~1') : '',
      position: parent ? ++parent.count : 1,
      count: 0,
      text: '',
    }
    items.push(entry)
    if (!current || typeof current !== 'object') {
      entry.text = JSON.stringify(current)
      return
    }
    if (ancestors.has(current)) throw Error('数据包含循环引用，无法展示为 JSON。')
    ancestors.add(current)
    const array = Array.isArray(current)
    if (
      !array &&
      Object.getPrototypeOf(current) !== Object.prototype &&
      Object.getPrototypeOf(current) !== null
    )
      throw Error('仅支持普通 JSON 对象和数组。')
    if (array && current.length + items.length > 2000) throw Error(large)
    for (const name in current) {
      if (!Object.hasOwn(current, name)) continue
      if (array && name !== String(entry.count)) throw Error('数组需要连续的下标。')
      const property = Object.getOwnPropertyDescriptor(current, name)
      if (!property || !('value' in property)) throw Error('无法读取计算属性，请提供普通 JSON 数据。')
      visit(property.value, name, entry)
    }
    if (array && current.length !== entry.count) throw Error('数组需要连续的下标。')
    entry.text = array ? '[' + entry.count + ']' : '{' + entry.count + '}'
    ancestors.delete(current)
  }
  try {
    visit(value, '根节点')
    return { items }
  } catch (error) {
    return { items: [], error: error instanceof Error ? error.message : '无法读取 JSON 数据。' }
  }
}

// Serialize from the inspected tree. Avoid invoking user-provided getters or toJSON methods.
export function jsonText(items: JsonEntry[], entry: JsonEntry) {
  let index = items.indexOf(entry)
  function read(): string {
    const item = items[index++]
    if (item.kind !== 'array' && item.kind !== 'object') return item.text
    const array = item.kind === 'array'
    const values: string[] = []
    for (let i = 0; i < item.count; i++) {
      const prefix = array ? '' : JSON.stringify(items[index].key) + ': '
      values.push(prefix + read())
    }
    const indent = '  '.repeat(item.depth - entry.depth)
    const line = '\n' + indent + '  '
    return (
      (array ? '[' : '{') +
      (values.length ? line + values.join(',' + line) + '\n' + indent : '') +
      (array ? ']' : '}')
    )
  }
  return read()
}

export type DiffBlock = {
  startA: number
  startB: number
  left: string[]
  right: string[]
  change: number
}

export function lineDiff(before: string, after: string) {
  const error = '每份文本最多 1,500 行、10 万字符，请分段对比。'
  const empty = { blocks: [] as DiffBlock[], changes: 0, added: 0, removed: 0, error }
  if (before.length > 100000 || after.length > 100000) return empty
  const lines = (text: string) => (text ? text.split(/\r\n?|\n/, 1501) : [])
  const a = lines(before)
  const b = lines(after)
  if (a.length > 1500 || b.length > 1500) return empty

  // A bounded longest-common-subsequence table aligns insertions and deletions.
  const stride = b.length + 1
  const lengths = new Uint16Array((a.length + 1) * stride)
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const cell = i * stride + j
      lengths[cell] =
        a[i] === b[j]
          ? lengths[cell + stride + 1] + 1
          : Math.max(lengths[cell + stride], lengths[cell + 1])
    }
  }
  let changes = 0,
    added = 0,
    removed = 0,
    i = 0,
    j = 0
  const blocks: DiffBlock[] = []
  while (i < a.length || j < b.length) {
    const same = a[i] === b[j]
    let block = blocks.at(-1)
    if (!block || (block.change === 0) !== same) {
      block = { startA: i + 1, startB: j + 1, left: [], right: [], change: same ? 0 : ++changes }
      blocks.push(block)
    }
    const cell = i * stride + j
    if (same) {
      block.left.push(a[i++])
      block.right.push(b[j++])
    } else if (j === b.length || (i < a.length && lengths[cell + stride] >= lengths[cell + 1])) {
      block.left.push(a[i++])
      removed++
    } else {
      block.right.push(b[j++])
      added++
    }
  }
  return { blocks, changes, added, removed, error: '' }
}

export function inlineParts(text: string, other?: string) {
  if (!other || other === text) return [text, '', '']
  const a = Array.from(text),
    b = Array.from(other)
  let start = 0,
    end = 0
  while (start < a.length && a[start] === b[start]) start++
  while (end < Math.min(a.length, b.length) - start && a.at(-1 - end) === b.at(-1 - end)) end++
  return [
    a.slice(0, start).join(''),
    a.slice(start, a.length - end).join(''),
    a.slice(a.length - end).join(''),
  ]
}
