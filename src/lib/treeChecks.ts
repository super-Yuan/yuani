import type { TreeNode } from './Tree.tsx'

type Mark = boolean | 'mixed'
type Summary = { mark: Mark; count: number; total: number; locked: boolean; direct: boolean }

// Expand supplied branch keys downwards, then compute full/partial checks
// upwards. Locked subtrees preserve explicit checks but never vote on a parent.
function resolve(items: readonly TreeNode[], requested: ReadonlySet<string>, strict: boolean) {
  const states = new Map<string, Summary>()
  function read(node: TreeNode, inherited = false, blocked = false) {
    const locked = blocked || !!node.disabled
    const picked = requested.has(node.value) || (!locked && inherited)
    const result: Summary = { mark: picked, count: 0, total: 0, locked, direct: true }
    states.set(node.value, result)
    for (const child of node.children ?? []) {
      const state = read(child, !strict && picked, locked)
      if (!state.locked) {
        result.count += state.count
        result.total += state.total
      }
    }
    if (!result.total || strict || locked) {
      result.total = 1
      result.count = Number(picked)
    } else {
      result.direct = false
      result.mark = result.count === result.total || (result.count > 0 ? 'mixed' : false)
    }
    return result
  }
  for (const root of items) read(root)
  return states
}

function full(states: ReadonlyMap<string, Summary>) {
  return [...states].filter(([, state]) => state.mark === true).map(([key]) => key)
}

// A matching parent retains its descendants. A matching leaf retains its path.
function search(items: readonly TreeNode[], query: string): TreeNode[] {
  const visible: TreeNode[] = []
  for (const item of items) {
    if (item.label.toLowerCase().includes(query)) visible.push(item)
    else if (item.children?.length && !item.disabled) {
      const children = search(item.children, query)
      if (children.length) visible.push({ ...item, children })
    }
  }
  return visible
}

export function treeChecks(
  items: readonly TreeNode[],
  value: readonly string[],
  strict = false,
  query = '',
) {
  const term = query.trim().toLowerCase()
  const all = resolve(items, new Set(value), strict)
  const checked = full(all)
  const nodes = term ? search(items, term) : items
  const states = term ? resolve(nodes, new Set(checked), strict) : all
  const byKey = new Map<string, TreeNode>()
  const expanded: string[] = []
  function index(list: readonly TreeNode[]) {
    for (const node of list) {
      byKey.set(node.value, node)
      if (node.children?.length && !node.disabled) {
        expanded.push(node.value)
        index(node.children)
      }
    }
  }
  index(nodes)

  function toggle(key: string) {
    const target = byKey.get(key)
    const state = states.get(key)
    if (!target || !state || state.locked) return checked
    const clear = state.mark === true
    // Only independently selected keys are authoritative. Reusing every
    // checked parent here would re-check a leaf that was just cleared.
    const next = new Set(checked.filter((id) => all.get(id)!.direct))
    function set(node: TreeNode) {
      const previous = all.get(node.value)!
      if (previous.locked) return
      if (previous.direct) {
        if (clear) next.delete(node.value)
        else next.add(node.value)
      } else for (const child of node.children ?? []) set(child)
    }
    set(target)
    return full(resolve(items, next, strict))
  }
  return {
    nodes,
    checked,
    states,
    expanded,
    toggle,
    submittable: checked.filter((key) => !all.get(key)!.locked),
  }
}
