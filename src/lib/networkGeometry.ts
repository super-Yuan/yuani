export type NetworkNode = { id: string; label: string; color?: string; group?: string }
export type NetworkLink = { source: string; target: string; value: number; color?: string }
export type NetworkProps = {
  nodes: readonly NetworkNode[]
  links: readonly NetworkLink[]
  showLabels?: boolean
}

export function bounded(value: number, defaultValue: number, min: number, max: number) {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : defaultValue
}

// Retain source indices so filtering a graph never changes the onSelect payload.
export function network(nodes: readonly NetworkNode[], links: readonly NetworkLink[], visible?: boolean[]) {
  const ids = new Map(nodes.map(({ id }, i) => [id, i]))
  const invalid = ids.size !== nodes.length
  const points = nodes.map((node, i) => ({
    ...node,
    i,
    from: [] as number[],
    to: [] as number[],
    input: 0,
    output: 0,
    level: 0,
  }))
  let largest = 0
  const edges = links.flatMap(({ source, target, value, color }) => {
    const a = ids.get(source),
      b = ids.get(target)
    if (
      invalid ||
      a === undefined ||
      b === undefined ||
      a === b ||
      !Number.isFinite(value) ||
      value <= 0 ||
      (visible && (!visible[a] || !visible[b]))
    )
      return []
    largest = Math.max(largest, value)
    return [{ a, b, value, color }]
  })
  edges.forEach(({ a, b, value }, i) => {
    points[a].to.push(i)
    points[b].from.push(i)
    points[a].output += value
    points[b].input += value
  })
  return { points, edges, invalid, largest }
}
export type Network = ReturnType<typeof network>

export function flowLevels({ points, edges }: Network, align: 'start' | 'end') {
  const degree = points.map((p) => p.from.length)
  const queue = points.filter((p) => degree[p.i] === 0)
  let last = 0
  for (const point of queue) {
    for (const i of point.to) {
      const { b } = edges[i]
      const dest = points[b]
      dest.level = Math.max(dest.level, point.level + 1)
      last = Math.max(last, dest.level)
      if (--degree[b] === 0) queue.push(dest)
    }
  }
  if (queue.length !== points.length || !edges.length) return []
  const columns = Array.from({ length: last + 1 }, () => [] as number[])
  for (const p of points) {
    if (!p.from.length && !p.to.length) continue
    if (align === 'end' && !p.to.length) p.level = last
    columns[p.level].push(p.i)
  }
  return columns
}

// Fit a shared pixels-per-unit scale across all levels. Small flows retain
// their exact width, with additional whitespace only for the label hit area.
export function fitFlows(
  model: Network,
  columns: number[][],
  width: number,
  height: number,
  bar: number,
  gap: number,
  slot: number,
) {
  const { points, edges, largest } = model
  const weights = points.map((p) => {
    const sum = (list: number[]) => list.reduce((acc, i) => acc + edges[i].value / largest, 0)
    return Math.max(sum(p.from), sum(p.to))
  })
  const step = Math.max(0, width - 8 - bar) / Math.max(1, columns.length - 1)
  const shapes = points.map(() => ({ x: 0, y: 0, h: 0 }))
  let lo = 0,
    hi = height
  for (let pass = 0; pass < 22; pass++) {
    const k = (hi + lo) / 2
    const fits = columns.every(
      (c) => c.reduce((n, i) => n + Math.max(slot, weights[i] * k), gap * (c.length - 1)) <= height - 12,
    )
    if (fits) lo = k
    else hi = k
  }
  for (const col of columns) {
    const space = col.map((i) => Math.max(slot, weights[i] * lo))
    let y = (height - space.reduce((a, b) => a + b, 0) - gap * (col.length - 1)) / 2
    col.forEach((i, index) => {
      const h = weights[i] * lo
      shapes[i] = { x: 4 + points[i].level * step, y: y + (space[index] - h) / 2, h }
      y += space[index] + gap
    })
  }
  const bands = edges.map((edge) => ({ start: 0, end: 0, size: (edge.value / largest) * lo }))
  for (const p of points) {
    const pack = (list: number[], side: 'start' | 'end', key: 'a' | 'b') => {
      const total = list.reduce((sum, i) => sum + bands[i].size, 0)
      let y = shapes[p.i].y + (shapes[p.i].h - total) / 2
      for (const i of list.slice().sort((a, b) => shapes[edges[a][key]].y - shapes[edges[b][key]].y)) {
        bands[i][side] = y
        y += bands[i].size
      }
    }
    pack(p.from, 'end', 'a')
    pack(p.to, 'start', 'b')
  }
  return { shapes, bands, step }
}

export function graphLayout(
  model: Network,
  visible: boolean[],
  width: number,
  height: number,
  radius: number,
  radial: boolean,
  labels: boolean,
) {
  const ids = model.points.filter((p) => visible[p.i]).map((p) => p.i)
  const degree = model.points.map((p) => p.to.length + p.from.length)
  const hub = ids.reduce((best, i) => (degree[i] > degree[best] ? i : best), ids[0])
  const center = ids.length === 1 || (radial && ids.length > 2)
  const rim = center ? ids.filter((i) => i !== hub) : ids
  const maxRadius = Math.min(radius, Math.max(5, (Math.min(width, height) * 1.3) / Math.max(1, rim.length)))
  const padX = Math.max(maxRadius * 1.25 + 7, labels ? Math.min(40, width * 0.15) : 0)
  const padY = maxRadius * 1.25 + 8
  const room = labels ? 23 : 0
  const spanX = Math.max(0, width / 2 - padX)
  const spanY = Math.max(0, (height - room) / 2 - padY)
  const layout = model.points.map(() => ({ x: 0, y: 0, r: 0 }))
  if (center) layout[hub].r = maxRadius * 1.18
  rim.forEach((i, n) => {
    const angle = n * ((2 * Math.PI) / rim.length) - (rim.length === 2 ? 0 : Math.PI / 2)
    layout[i] = {
      x: Math.cos(angle) * spanX,
      y: Math.sin(angle) * spanY,
      r: maxRadius * (0.78 + (0.34 * degree[i]) / (degree[hub] || 1)),
    }
  })
  return { layout, padX, padY, room }
}

// Parallel and opposing links bend to separate sides of the same chord.
export function bendEdges({ edges }: Network) {
  const groups = new Map<string, number[]>()
  const bends = edges.map(() => 0)
  edges.forEach(({ a, b }, i) => {
    const key = a < b ? a + '-' + b : b + '-' + a
    const group = groups.get(key) ?? []
    group.push(i)
    groups.set(key, group)
  })
  for (const group of groups.values()) {
    group.forEach((index, i) => {
      const { a, b } = edges[index]
      bends[index] = (i - (group.length - 1) / 2) * (a < b ? 1 : -1) * Math.min(44, 112 / group.length)
    })
  }
  return bends
}
