import { chartColor } from './ChartFrame.tsx'

export type HierarchyNode = {
  label: string
  value?: number
  color?: string
  children?: readonly HierarchyNode[]
}

export type Branch = {
  index: number
  label: string
  value: number
  color: string
  parent: Branch | null
  children: Branch[]
  end: number
  order: number
}

export const bound = (value: number, min: number, max: number, fallback: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback

// Preorder assigns a permanent index before filtering, even for invalid leaves.
// Explicit enter/leave frames also handle long chains without recursive calls.
export function hierarchy(data: readonly HierarchyNode[]) {
  const nodes: Branch[] = [],
    roots: Branch[] = []
  type Visit = { item: HierarchyNode; parent: Branch | null; order: number; leave?: Branch }
  const path = new Set<HierarchyNode>()
  const stack: Visit[] = data.map((item, order) => ({ item, parent: null, order })).reverse()
  while (stack.length) {
    const { item, parent, order, leave } = stack.pop()!
    if (leave) {
      path.delete(item)
      leave.end = nodes.length
      leave.value = leave.children.reduce((sum, child) => sum + child.value, 0)
      if (!Number.isFinite(leave.value)) leave.value = 0
      continue
    }
    if (path.has(item)) continue
    const node: Branch = {
      label: item.label,
      index: nodes.length,
      parent,
      children: [],
      end: nodes.length + 1,
      order,
      color: item.color ?? parent?.color ?? chartColor(order),
      value: typeof item.value === 'number' && Number.isFinite(item.value) && item.value > 0 ? item.value : 0,
    }
    nodes.push(node)
    if (parent) parent.children.push(node)
    else roots.push(node)
    if (item.children?.length) {
      path.add(item)
      stack.push({ item, parent, order, leave: node })
      for (let i = item.children.length - 1; i >= 0; i--)
        stack.push({ item: item.children[i], parent: node, order: i })
    }
  }
  return { nodes, roots }
}

export function ancestors(node: Branch | null) {
  const path: Branch[] = []
  for (let b = node; b; b = b.parent) path.push(b)
  return path.reverse()
}

// Both layouts interpolate four coordinates per node. Screen position uses
// the plot centre as origin, angles start at twelve o'clock.
export type Layout = { positions: number[]; depth: number[]; headers: number[] }
type Plot = {
  count: number
  roots: Branch[]
  total: number
  depth: number
  gap: number
  width: number
  height: number
}
function blank(count: number): Layout {
  return { positions: Array(count * 4).fill(0), depth: Array(count).fill(0), headers: Array(count).fill(0) }
}

export function treemap(plot: Plot, showHeaders: boolean) {
  const { count, width, height, roots, gap, depth } = plot
  const layout = blank(count)
  // Binary partition near half the weight along the longer edge. The order is
  // stable when weights change, and area is allocated before visual padding.
  function tiles(list: Branch[], x: number, y: number, w: number, h: number, level: number) {
    if (!list.length || w <= 0 || h <= 0) return
    const prefix = [0]
    for (const b of list) prefix.push(prefix[prefix.length - 1] + b.value)
    type Region = [number, number, number, number, number, number]
    const stack: Region[] = [[0, list.length, x, y, w, h]]
    while (stack.length) {
      const [lo, hi, left, top, width, height] = stack.pop()!
      const sum = prefix[hi] - prefix[lo]
      if (sum <= 0) continue
      if (hi - lo > 1) {
        const aim = prefix[lo] + sum / 2
        let l = lo + 1,
          r = hi - 1
        while (l < r) {
          const m = Math.floor((l + r) / 2)
          if (prefix[m] < aim) l = m + 1
          else r = m
        }
        const cut = l > lo + 1 && Math.abs(aim - prefix[l - 1]) < Math.abs(prefix[l] - aim) ? l - 1 : l
        const ratio = (prefix[cut] - prefix[lo]) / sum
        if (width >= height) {
          const span = width * ratio
          stack.push([lo, cut, left, top, span, height], [cut, hi, left + span, top, width - span, height])
        } else {
          const span = height * ratio
          stack.push([lo, cut, left, top, width, span], [cut, hi, left, top + span, width, height - span])
        }
        continue
      }
      const node = list[lo],
        i = node.index
      const padding = Math.min(gap / 2, width * 0.19, height * 0.19)
      const tw = width - 2 * padding,
        th = height - 2 * padding
      layout.positions[i * 4] = left + padding
      layout.positions[i * 4 + 1] = top + padding
      layout.positions[i * 4 + 2] = tw
      layout.positions[i * 4 + 3] = th
      layout.depth[i] = level
      const header = showHeaders ? 27 : 7
      const inset = Math.max(2, 5 - gap / 2)
      if (level < depth && node.children.length && tw >= 45 && th >= header + 22) {
        layout.headers[i] = header
        tiles(
          node.children.filter((c) => c.value > 0),
          left + padding + inset,
          top + padding + header,
          tw - inset * 2,
          th - header - inset,
          level + 1,
        )
      }
    }
  }
  tiles(roots, -width / 2, -height / 2, width, height, 1)
  return layout
}
export const tau = 2 * Math.PI
export function sunburst(plot: Plot, inner: number, angle: number) {
  const { roots, count, width, height, total, depth } = plot
  const layout = blank(count)
  let levels = 1
  const radius = Math.max(1, Math.min(width, height) / 2 - 6)
  const hole = radius * inner
  function ring(list: Branch[], start: number, span: number, sum: number, level: number) {
    let cursor = start
    for (const node of list) {
      if (!node.value) continue
      const fraction = node.value / sum,
        part = span * fraction,
        i = node.index
      layout.depth[i] = level
      levels = Math.max(levels, level)
      layout.positions[i * 4] = cursor
      layout.positions[i * 4 + 1] = cursor + part
      if (level < depth && node.children.length) ring(node.children, cursor, part, node.value, level + 1)
      cursor += part
    }
  }
  ring(roots, angle, tau, total, 1)
  const step = (radius - hole) / levels
  for (const [i, level] of layout.depth.entries()) {
    if (!level) continue
    layout.positions[i * 4 + 2] = hole + step * (level - 1)
    layout.positions[i * 4 + 3] = hole + step * level
  }
  return layout
}
export function polar(angle: number, r: number) {
  return [Math.sin(angle) * r, -Math.cos(angle) * r]
}
export function sector(begin: number, end: number, inner: number, outer: number) {
  const middle = (begin + end) / 2
  const arc = (r: number, to: number, dir: number) => 'A' + r + ',' + r + ' 0 0 ' + dir + ' ' + polar(to, r)
  const full = end - begin >= tau - 0.000001
  const out = 'M' + polar(begin, outer) + arc(outer, middle, 1) + arc(outer, end, 1)
  if (inner <= 0) return out + (full ? 'Z' : 'L0 0Z')
  return out + (full ? 'ZM' : 'L') + polar(end, inner) + arc(inner, middle, 0) + arc(inner, begin, 0) + 'Z'
}
