import type { TreeNode } from './Tree.tsx'

export type TreeSearch = { text: string; at: number }

// Include matching descendants and their ancestors without mutating the caller's
// expansion keys. Searching never starts requests for undiscovered children.
export function filterTree(
  nodes: readonly TreeNode[],
  loaded: ReadonlyMap<string, readonly TreeNode[]>,
  query: string,
  filter?: (node: TreeNode, query: string) => boolean,
) {
  const expanded = new Set<string>()
  const needle = query.normalize('NFKC').toLowerCase()
  function visit(items: readonly TreeNode[]): TreeNode[] {
    const matches: TreeNode[] = []
    for (const item of items) {
      const children = item.children ?? (item.lazy ? loaded.get(item.value) : undefined)
      const hits = children && !item.disabled ? visit(children) : []
      if (hits.length) {
        expanded.add(item.value)
        matches.push({ ...item, children: hits })
      } else if (filter ? filter(item, query) : item.label.normalize('NFKC').toLowerCase().includes(needle)) {
        matches.push(item)
      }
    }
    return matches
  }
  return { items: visit(nodes), expanded }
}

// Search the visible order without changing selection or opening hidden branches.
// Repeated letters cycle. A continuing prefix tries the focused row first.
export function matchTreeLabel(
  query: TreeSearch,
  key: string,
  from: number,
  count: number,
  nodeAt: (index: number) => TreeNode,
  now = Date.now(),
) {
  if (Array.from(key).length !== 1 || !key.trim()) return -1
  const letter = key.normalize('NFKC').toLowerCase()
  const append = now - query.at <= 650 && query.text !== letter && query.text !== ''
  query.text = append ? query.text + letter : letter
  query.at = now
  for (let step = 0; step < count; step++) {
    const index = (from + step + (append ? 0 : 1)) % count
    const node = nodeAt(index)
    if (!node.disabled && node.label.trimStart().normalize('NFKC').toLowerCase().startsWith(query.text))
      return index
  }
  return -1
}

export type TreeRow = {
  node: TreeNode
  level: number
  parent?: string
  position: number
  size: number
}

// Only walk expanded branches. An explicit children array takes precedence over cached lazy data.
export function projectTree(
  items: readonly TreeNode[],
  expanded: ReadonlySet<string>,
  loaded: ReadonlyMap<string, readonly TreeNode[]>,
) {
  const rows: TreeRow[] = []
  function visit(nodes: readonly TreeNode[], level: number, parent?: string) {
    nodes.forEach((entry, i) => {
      const children = entry.children ?? (entry.lazy ? loaded.get(entry.value) : undefined)
      const node = children === entry.children ? entry : { ...entry, children }
      rows.push({ node, level, parent, position: i + 1, size: nodes.length })
      if (children && !entry.disabled && expanded.has(node.value)) visit(children, level + 1, node.value)
    })
  }
  visit(items, 1)
  return rows
}

// Materialize already fetched descendants on edit, so the emitted tree can be saved without a cache.
export function editBranch(
  items: readonly TreeNode[],
  value: string,
  loaded: ReadonlyMap<string, readonly TreeNode[]>,
  label?: string,
) {
  const ids = new Set<string>()
  function materialize(nodes: readonly TreeNode[]): TreeNode[] {
    return nodes.map((node) => {
      ids.add(node.value)
      const children = node.children ?? (node.lazy ? loaded.get(node.value) : undefined)
      return children ? { ...node, children: materialize(children) } : node
    })
  }
  const tree = materialize(items)
  function copy(node: TreeNode): TreeNode {
    let i = 1
    while (ids.has(node.value + '-copy-' + i)) i++
    const id = node.value + '-copy-' + i
    ids.add(id)
    return { ...node, value: id, children: node.children?.map(copy) }
  }
  function change(nodes: readonly TreeNode[]): TreeNode[] {
    return nodes.flatMap((node) => {
      if (node.value === value && !node.disabled) {
        if (label !== undefined) return [{ ...node, label: label.trim() || node.label }]
        return [node, { ...copy(node), label: node.label + ' 副本' }]
      }
      return [node.children && !node.disabled ? { ...node, children: change(node.children) } : node]
    })
  }
  return change(tree)
}
