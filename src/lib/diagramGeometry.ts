import type { ReactNode } from 'react'

export type Point = { x: number; y: number }
export type Camera = Point & { zoom: number }
export type DiagramNode = Point & {
  id: string
  label: string
  color?: string
  icon?: ReactNode
  kind?: 'step' | 'start' | 'end' | 'branch' | 'root' | 'topic' | 'leaf'
  expanded?: boolean
}
export type DiagramEdge = { from: string; to: string; label?: string }
export type Orientation = 'down' | 'right'

export const box = { w: 112, h: 44 }

// The camera lives in diagram coordinates. Resizing a host keeps its center stable.
export function fit(nodes: readonly Point[], width: number, height: number): Camera {
  if (!nodes.length) return { x: 0, y: 0, zoom: 1 }
  const xs = nodes.map((n) => n.x),
    ys = nodes.map((n) => n.y)
  const x1 = Math.min(...xs),
    x2 = Math.max(...xs)
  const y1 = Math.min(...ys),
    y2 = Math.max(...ys)
  return {
    x: (x1 + x2) / 2,
    y: (y1 + y2) / 2,
    zoom: Math.max(
      0.1,
      Math.min(1.1, (width - 20) / (x2 - x1 + box.w + 20), (height - 20) / (y2 - y1 + box.h + 20)),
    ),
  }
}

// Draw the open tip in the edge's own colour and coordinate system. Its
// centreline is the final straight segment of the curve, even on tight bends.
function arrowPath(x: number, y: number, dx: number, dy: number) {
  const baseX = x - dx
  const baseY = y - dy
  const w = dy * 0.75
  const h = dx * 0.75
  return `M${baseX - w} ${baseY + h} L${x} ${y} L${baseX + w} ${baseY - h}`
}

export function curve(from: Point, to: Point, direction?: Orientation, nodeHeight = box.h) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  // Compare the space between the node borders. Comparing their centres alone
  // can force an arrow through a narrow side gap when there is room below.
  const roomX = Math.abs(dx) - box.w
  const roomY = Math.abs(dy) - nodeHeight
  const vertical = direction ? direction === 'down' : roomY > roomX
  const room = vertical ? roomY : roomX
  const head = nodeHeight > box.h ? 8 : 6
  const gap = direction ? 0 : 5

  // Neighbours can touch during a drag. Use their outside ports instead of
  // reversing the tangent or hiding the arrow under the destination.
  if (!direction && room < gap + head + 2) {
    if (vertical) {
      const right = Math.max(from.x, to.x) + box.w / 2 + 30
      const tip = to.x + box.w / 2 + gap
      return {
        d: `M${from.x + box.w / 2} ${from.y} C${right} ${from.y} ${right} ${to.y} ${tip + head} ${to.y} L${tip} ${to.y}`,
        arrow: arrowPath(tip, to.y, -head, 0),
        x: right,
        y: (from.y + to.y) / 2,
      }
    }
    const top = Math.min(from.y, to.y) - nodeHeight / 2 - 30
    const tip = to.y - nodeHeight / 2 - gap
    return {
      d: `M${from.x} ${from.y - nodeHeight / 2} C${from.x} ${top} ${to.x} ${top} ${to.x} ${tip - head} L${to.x} ${tip}`,
      arrow: arrowPath(to.x, tip, 0, head),
      x: (from.x + to.x) / 2,
      y: top,
    }
  }

  const ux = vertical ? 0 : Math.sign(dx)
  const uy = vertical ? Math.sign(dy) : 0
  const x1 = from.x + ux * (box.w / 2)
  const y1 = from.y + uy * (nodeHeight / 2)
  const x2 = to.x - ux * (box.w / 2 + gap)
  const y2 = to.y - uy * (nodeHeight / 2 + gap)
  const endX = x2 - (direction ? 0 : ux * head)
  const endY = y2 - (direction ? 0 : uy * head)
  const x = (x1 + endX) / 2
  const y = (y1 + endY) / 2
  const controls = vertical ? [x1, y, endX, y] : [x, y1, x, endY]
  return {
    d: `M${x1} ${y1} C${controls.join(' ')} ${endX} ${endY}` + (direction ? '' : ` L${x2} ${y2}`),
    arrow: direction ? undefined : arrowPath(x2, y2, ux * head, uy * head),
    x: x + (vertical && !dx ? 19 : 0),
    y: y - (!vertical && !dy ? 13 : 0),
  }
}
