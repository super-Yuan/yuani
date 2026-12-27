type Position = readonly number[]
type Polygon = readonly (readonly Position[])[]
type Geometry =
  | { type: 'Polygon'; coordinates: Polygon }
  | { type: 'MultiPolygon'; coordinates: readonly Polygon[] }

export type GeoFeatureCollection = {
  type: 'FeatureCollection'
  features: readonly {
    type: 'Feature'
    id?: string | number
    properties?: Readonly<Record<string, unknown>> | null
    geometry: Geometry | null
  }[]
}
export type GeoPoint = {
  id: string
  label: string
  lon: number
  lat: number
  value?: number
  color?: string
}
export type MapDatum = {
  id: string | number
  value: number
  label?: string
  color?: string
}
export type FlightRoute = {
  source: string
  target: string
  value: number
  label?: string
  color?: string
}
type XY = { x: number; y: number }
const valid = (x: number, y: number) =>
  Number.isFinite(x) && Math.abs(x) <= 180 && Number.isFinite(y) && Math.abs(y) <= 90
const ringValid = (ring: readonly Position[]) => ring.length >= 3 && ring.every((p) => valid(p[0], p[1]))
export function bound(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}
const round = (n: number) => Math.round(n * 100) / 100

// Find a label position on a wide interior span of the largest polygon.
// Intersections come in pairs under the same even-odd rule used in the SVG.
function interior(rings: XY[][]) {
  const outer = rings[0]
  let top = Infinity,
    bottom = -Infinity,
    area = 0
  outer.forEach((p, i) => {
    const q = outer[(i + 1) % outer.length]
    area += p.x * q.y - q.x * p.y
    top = Math.min(top, p.y)
    bottom = Math.max(bottom, p.y)
  })
  let x = outer[0].x,
    y = outer[0].y,
    best = 0
  for (const step of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
    const scan = (top + bottom) / 2 + (step * (bottom - top)) / 10
    const hits: number[] = []
    for (const ring of rings) {
      ring.forEach((p, i) => {
        const q = ring[(i + 1) % ring.length]
        if (p.y > scan !== q.y > scan) hits.push(p.x + ((q.x - p.x) * (scan - p.y)) / (q.y - p.y))
      })
    }
    hits.sort((a, b) => a - b)
    for (let i = 0; i + 1 < hits.length; i += 2) {
      const score = (hits[i + 1] - hits[i]) * (1 - 0.105 * Math.abs(step))
      if (score > best) {
        best = score
        x = (hits[i] + hits[i + 1]) / 2
        y = scan
      }
    }
  }
  return { x, y, area: Math.abs(area) / 2 }
}

export function projectMap(
  geo: GeoFeatureCollection | undefined,
  points: readonly GeoPoint[],
  width: number,
  height: number,
) {
  let west = Infinity,
    east = -Infinity,
    north = -Infinity,
    south = Infinity,
    left = Infinity,
    right = -Infinity
  function extent(lon: number, lat: number) {
    west = Math.min(west, lon)
    east = Math.max(east, lon)
    north = Math.max(north, lat)
    south = Math.min(south, lat)
    const shifted = lon < 0 ? lon + 360 : lon
    left = Math.min(left, shifted)
    right = Math.max(right, shifted)
  }
  const features = (geo?.features ?? []).flatMap((feature, i) => {
    const g = feature.geometry
    const parts = g?.type === 'Polygon' ? [g.coordinates] : g?.type === 'MultiPolygon' ? g.coordinates : []
    const polygons = parts.filter((p) => p.length && p.every(ringValid))
    if (!polygons.length) return []
    for (const p of polygons) for (const [x, y] of p[0]) extent(x, y)
    const id = String(feature.id ?? feature.properties?.id ?? feature.properties?.name ?? i)
    return [{ id, label: String(feature.properties?.name ?? id), polygons }]
  })
  for (const p of points) if (valid(p.lon, p.lat)) extent(p.lon, p.lat)
  const dateline = east - west > 300 && right - left < east - west
  if (dateline) {
    west = left
    east = right
  }
  // A local equirectangular projection, fitted to the union of outlines and points.
  const cos = Math.max(0.01, Math.cos(((north + south) * Math.PI) / 360))
  const px = Math.min(28, width * 0.065)
  const py = Math.min(features.length ? 22 : 30, height * 0.16)
  const k = Math.min(
    Math.max(1, width - 2 * px) / Math.max(0.000001, (east - west) * cos),
    Math.max(1, height - 2 * py) / Math.max(0.000001, north - south),
  )
  function project(x: number, y: number) {
    if (dateline && x < 0) x += 360
    return {
      x: round(width / 2 + (x - (west + east) / 2) * k * cos),
      y: round(height / 2 - (y - (north + south) / 2) * k),
    }
  }
  const regions = features.flatMap(({ id, label, polygons }) => {
    let d = '',
      center = { x: 0, y: 0, area: 0 }
    for (const part of polygons) {
      const rings = part.map((ring) => ring.map(([x, y]) => project(x, y)))
      const candidate = interior(rings)
      if (candidate.area > center.area) center = candidate
      for (const ring of rings) d += 'M' + ring.map((p) => p.x + ',' + p.y).join('L') + 'Z'
    }
    return center.area > 0 ? [{ id, label, d, ...center }] : []
  })
  const byId = new Map(regions.map((r) => [r.id, r]))
  const locations = points.map((p) => (valid(p.lon, p.lat) ? { ...p, ...project(p.lon, p.lat) } : null))
  return { regions, byId, locations }
}

export function arcFor(
  start: XY,
  end: XY,
  curve: number,
  width: number,
  height: number,
  screen: (p: XY) => XY,
) {
  // Clamp the control point in map space so panning never changes the route's shape.
  const control = screen({
    x: bound(
      (start.x + end.x) / 2 + (end.y - start.y) * curve,
      Math.min(8, width / 2),
      Math.max(8, width - 8),
    ),
    y: bound((start.y + end.y) / 2 - (end.x - start.x) * curve, 8, height - 8),
  })
  const a = screen(start),
    b = screen(end),
    { x: cx, y: cy } = control
  const u = (a.x + b.x) / 2,
    v = (a.y + b.y) / 2
  const d = 'M' + a.x + ',' + a.y + 'Q' + round(cx) + ',' + round(cy) + ' ' + b.x + ',' + b.y
  const t = 0.73,
    s = 1 - t
  const tx = a.x * s * s + 2 * s * t * cx + b.x * t * t
  const ty = a.y * s * s + 2 * s * t * cy + b.y * t * t
  const angle = (Math.atan2(s * (cy - a.y) + t * (b.y - cy), s * (cx - a.x) + t * (b.x - cx)) * 180) / Math.PI
  return { x: (u + cx) / 2, y: (v + cy) / 2, d, tx, ty, angle }
}

// Original, fictitious archipelago shared by the offline documentation examples.
const xy = (x: number, y: number) => [158 + x / 100, 6.6 - y / 100]
const portName = (i: number) => ['雾岬', '松林', '月湾', '白沙', '灯塔', '南礁'][i]
function island(coords: number[]): Polygon {
  const ring: Position[] = []
  for (let i = 0; i < coords.length; i += 2) ring.push(xy(coords[i], coords[i + 1]))
  ring.push(ring[0])
  return [ring.reverse()]
}
const islands: Polygon[][] = [
  [
    island([
      0, 18, 4, 16, 4, 11, 8, 10, 10, 4, 15, 5, 17, 3, 23, 7, 29, 7, 32, 11, 29, 15, 34, 18, 31, 22, 26, 23,
      24, 27, 18, 26, 16, 30, 11, 28, 9, 25, 4, 25, 4, 21,
    ]),
    island([29, 27, 33, 26, 34, 29, 31, 31]),
  ],
  [
    island([
      33, 4, 43, 5, 45, 1, 51, 3, 60, 0, 63, 4, 68, 6, 70, 12, 66, 14, 65, 19, 59, 20, 56, 24, 49, 23, 47, 20,
      41, 20, 39, 15, 35, 12, 37, 8,
    ]),
    island([70, 1, 73, 2, 75, 6, 71, 5]),
  ],
  [
    island([
      74, 13, 80, 12, 84, 8, 88, 11, 94, 8, 99, 10, 100, 15, 105, 18, 101, 19, 97, 17, 97, 21, 103, 25, 102,
      30, 96, 30, 93, 35, 87, 33, 83, 35, 78, 32, 78, 28, 74, 27, 76, 23, 71, 20,
    ]),
  ],
  [
    island([
      6, 35, 14, 36, 18, 32, 22, 35, 28, 34, 32, 38, 37, 38, 35, 44, 38, 47, 34, 49, 32, 54, 26, 52, 23, 55,
      17, 53, 15, 49, 8, 48, 10, 43, 5, 40,
    ]),
    island([3, 44, 6, 45, 5, 48, 2, 47]),
  ],
  [
    island([
      39, 34, 44, 28, 49, 30, 53, 27, 59, 28, 62, 26, 66, 28, 71, 26, 70, 34, 75, 38, 72, 41, 68, 42, 64, 47,
      61, 47, 58, 51, 51, 47, 46, 48, 42, 44, 44, 41, 39, 39,
    ]),
  ],
  [
    island([
      57, 55, 65, 51, 72, 51, 74, 46, 80, 47, 83, 42, 89, 43, 91, 40, 97, 39, 101, 36, 109, 38, 110, 43, 103,
      44, 101, 49, 94, 50, 93, 54, 87, 57, 80, 55, 77, 58, 69, 56, 66, 60, 60, 58,
    ]),
    island([103, 52, 107, 49, 109, 52, 106, 54]),
    island([95, 57, 98, 55, 100, 58, 96, 60]),
  ],
]
export const harborMap: GeoFeatureCollection = {
  type: 'FeatureCollection',
  features: islands.map((group, i) => ({
    type: 'Feature',
    id: 'abcdef'[i],
    properties: {
      get name() {
        return portName(i)
      },
    },
    geometry:
      group.length === 1
        ? { type: 'Polygon', coordinates: group[0] }
        : { type: 'MultiPolygon', coordinates: group },
  })),
}
export const harborPorts: readonly GeoPoint[] = [
  [18, 16],
  [53, 12],
  [89, 22],
  [22, 44],
  [57, 38],
  [86, 50],
].map(([x, y], i) => {
  const [lon, lat] = xy(x, y)
  return {
    id: 'abcdef'[i],
    get label() {
      return portName(i)
    },
    lon,
    lat,
  }
})
