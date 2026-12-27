export type Point = [number, number]
// Horizontal tangents at local extrema keep the cubic segments within the data range.
export function smooth(points: Point[]) {
  const slope = (i: number) => {
    const prev = points[i - 1],
      cur = points[i],
      next = points[i + 1]
    if (!prev) return next ? next[1] - cur[1] : 0
    if (!next) return cur[1] - prev[1]
    const left = cur[1] - prev[1],
      right = next[1] - cur[1]
    return left * right <= 0 ? 0 : (2 * left * right) / (left + right)
  }
  return points
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`
      const [a, b] = points[i - 1],
        w = (x - a) / 3
      return `C${a + w} ${b + slope(i - 1) / 3} ${x - w} ${y - slope(i) / 3} ${x} ${y}`
    })
    .join(' ')
}
