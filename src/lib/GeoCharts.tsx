import {
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartSize,
  useChartTween,
  type ChartOptions,
} from './ChartFrame.tsx'
import {
  arcFor,
  bound,
  projectMap,
  type GeoFeatureCollection,
  type GeoPoint,
  type MapDatum,
  type FlightRoute,
} from './geoGeometry.ts'
import { shorten, textWidth } from './cartesianGeometry.ts'

export {
  harborMap,
  harborPorts,
  type GeoFeatureCollection,
  type GeoPoint,
  type MapDatum,
  type FlightRoute,
} from './geoGeometry.ts'

type GeoOptions = ChartOptions & {
  geo?: GeoFeatureCollection
  zoomable?: boolean
  showLabels?: boolean
}
export type MapChartProps = GeoOptions & {
  data?: readonly MapDatum[]
  markers?: readonly GeoPoint[]
  colors?: readonly string[]
  showValues?: boolean
}
export type FlyLineChartProps = GeoOptions & {
  points: readonly GeoPoint[]
  routes: readonly FlightRoute[]
  curvature?: number
  duration?: number
  showTrail?: boolean
}
const palette = ['#b4eadc', '#43bec6', '#367fd9', '#4d43bf']
const noMarkers: readonly GeoPoint[] = []
const origin = { z: 1, x: 0, y: 0 }
type Dot = { x: number; y: number }

function useAtlas(options: GeoOptions, points: readonly GeoPoint[]) {
  const { width, height, ref } = useChartSize(options.height)
  const { geo, zoomable = true } = options
  const map = useMemo(() => projectMap(geo, points, width, height), [geo, points, width, height])
  const [view, move] = useState(origin)
  const [dragging, drag] = useState(false)
  const down = useRef<{ id: number; x: number; y: number; start: typeof origin; moved: boolean } | null>(null)
  const suppressClick = useRef(false)
  const target = useRef<number | null>(null)
  const zoom = zoomable ? view : origin
  const [dz, ox, oy] = useChartTween(
    [zoom.z - 1, zoom.x, zoom.y],
    !dragging && options.animated !== false,
    ref,
  )
  const scale = 1 + dz
  const dx = width * (ox - dz / 2),
    dy = height * (oy - dz / 2)
  const transform = 'translate(' + dx + ' ' + dy + ') scale(' + scale + ')'
  function screen(p: Dot) {
    return { x: p.x * scale + dx, y: p.y * scale + dy }
  }
  function change(z: number) {
    if (z === 1) move(origin)
    else move({ z, x: (zoom.x * z) / zoom.z, y: (zoom.y * z) / zoom.z })
  }
  function locate(e: SyntheticEvent<SVGSVGElement>) {
    const attr = (e.target as Element).closest('[data-yg-index]')?.getAttribute('data-yg-index')
    target.current = attr == null ? null : Number(attr)
  }
  function press(e: PointerEvent<SVGSVGElement>) {
    locate(e)
    if (!e.isPrimary || e.button !== 0) return
    suppressClick.current = false
    down.current =
      zoom.z > 1 ? { x: e.clientX, y: e.clientY, start: zoom, id: e.pointerId, moved: false } : null
  }
  function pan(e: PointerEvent<SVGSVGElement>) {
    const d = down.current
    if (!d || e.pointerId !== d.id || !e.buttons) {
      locate(e)
      return
    }
    const x = e.clientX - d.x,
      y = e.clientY - d.y
    if (!d.moved && Math.hypot(x, y) < 4) {
      locate(e)
      return
    }
    if (!d.moved) {
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
      drag(true)
    }
    const edge = (d.start.z - 1) / 2
    const rect = e.currentTarget.getBoundingClientRect()
    target.current = null
    if (rect.width && rect.height)
      move({
        z: d.start.z,
        x: bound(d.start.x + x / rect.width, -edge, edge),
        y: bound(d.start.y + y / rect.height, -edge, edge),
      })
  }
  function release(e: PointerEvent<SVGSVGElement>) {
    if (down.current?.id !== e.pointerId) return
    suppressClick.current = down.current.moved
    if (down.current.moved) drag(false)
    down.current = null
  }
  const handlers = {
    onPointerDownCapture: press,
    onPointerMoveCapture: pan,
    onPointerUpCapture: release,
    onPointerCancelCapture: release,
    onClickCapture: (e: SyntheticEvent<SVGSVGElement>) => {
      if (suppressClick.current) {
        e.stopPropagation()
        suppressClick.current = false
        target.current = null
      } else locate(e)
    },
  }
  const controls = zoomable && (
    <div
      className="yg-tools"
      role="group"
      aria-label="地图缩放"
      aria-description="放大后可用方向键平移地图"
      onKeyDown={(e) => {
        if (zoom.z === 1 || e.altKey || e.metaKey || e.ctrlKey) return
        const dx = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0
        const dy = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0
        if (!dx && !dy) return
        e.preventDefault()
        const edge = (zoom.z - 1) / 2
        move({ z: zoom.z, x: bound(zoom.x + dx / 5, -edge, edge), y: bound(zoom.y + dy / 5, -edge, edge) })
      }}
    >
      <button type="button" aria-label="缩小地图" disabled={zoom.z <= 1} onClick={() => change(zoom.z / 2)}>
        <Minus size={15} />
      </button>
      <span aria-live="polite">{zoom.z}×</span>
      <button type="button" aria-label="放大地图" disabled={zoom.z >= 8} onClick={() => change(zoom.z * 2)}>
        <Plus size={15} />
      </button>
      <button type="button" aria-label="重置地图" disabled={zoom.z <= 1} onClick={() => change(1)}>
        <RotateCcw size={14} />
      </button>
    </div>
  )
  return {
    ref,
    width,
    height,
    map,
    screen,
    transform,
    handlers,
    hitTest: () => target.current,
    pannable: zoom.z > 1,
    dragging,
    controls,
  }
}

type Atlas = ReturnType<typeof useAtlas>
function Ocean({ atlas, children }: { atlas: Atlas; children: ReactNode }) {
  const id = useId()
  return (
    <svg
      className="yuani-geo"
      width={atlas.width}
      height={atlas.height}
      data-pan={atlas.pannable}
      data-drag={atlas.dragging}
      {...atlas.handlers}
      aria-hidden
    >
      <defs>
        <pattern id={id} width={24} height={24} patternUnits="userSpaceOnUse">
          <path d="M9 12h6M12 9v6" stroke="#52759c" opacity=".14" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={'url(#' + id + ')'} />
      <g transform={atlas.transform} className="yg-coast" fillRule="evenodd" pointerEvents="none">
        {atlas.map.regions.map(({ id, d }, i) => (
          <path d={d} key={id + i} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      {children}
    </svg>
  )
}
function footer(atlas: Atlas, key: ReactNode) {
  if (!key && !atlas.controls) return null
  return (
    <div className="yg-footer">
      {key}
      {atlas.controls}
    </div>
  )
}
function coord(p: GeoPoint) {
  return p.lon.toFixed(3) + '°, ' + p.lat.toFixed(3) + '°'
}
type Label = { x: number; y: number; text: string; index?: number; value?: string; point?: boolean }
function Labels({ atlas, labels }: { atlas: Atlas; labels: Label[] }) {
  const drawn: { left: number; right: number; top: number; bottom: number }[] = []
  return (
    <g className="yg-labels">
      {labels.map(({ x, y, text, value, index, point }, i) => {
        if (x < 0 || y < 0 || x > atlas.width || y > atlas.height) return null
        const limit = bound(atlas.width * 0.22, 40, 95)
        const name = shorten(text, limit),
          reading = value ? shorten(value, limit / 0.86) : ''
        const w = Math.max(textWidth(name), textWidth(reading) * 0.86) / 2 + 2
        const h = reading ? 15 : 8
        const cx = bound(x, w + 1, atlas.width - w - 1)
        const cy = bound(point ? (y + 25 > atlas.height ? y - 17 : y + 17) : y, h + 1, atlas.height - h - 1)
        const box = { left: cx - w, right: cx + w, top: cy - h, bottom: cy + h }
        if (
          drawn.some(
            (b) => b.top < box.bottom && b.bottom > box.top && b.left < box.right && b.right > box.left,
          )
        )
          return null
        drawn.push(box)
        return (
          <text
            key={i}
            x={cx}
            y={cy + (reading ? -3 : 4)}
            data-yg-index={index}
            pointerEvents={index === undefined ? 'none' : undefined}
          >
            {name}
            {reading && (
              <tspan x={cx} dy={14}>
                {reading}
              </tspan>
            )}
          </text>
        )
      })}
    </g>
  )
}
function tint(colors: readonly string[], weight: number) {
  const p = bound(weight, 0, 1) * (colors.length - 1)
  const a = Math.min(Math.floor(p), colors.length - 2)
  return 'color-mix(in srgb,' + colors[a] + ',' + colors[a + 1] + ' ' + ((p - a) * 100).toFixed(2) + '%)'
}
export function MapChart({
  data = [],
  markers = noMarkers,
  showValues = false,
  colors = palette,
  showLabels = true,
  ...options
}: MapChartProps) {
  const atlas = useAtlas(options, markers)
  const { map, height, screen } = atlas
  const ramp = colors.length >= 2 ? colors : palette
  let low = Infinity,
    high = -Infinity
  const byRegion = new Map<string, number>()
  data.forEach(({ id, value }, i) => {
    if (!Number.isFinite(value) || !map.byId.has(String(id)) || byRegion.has(String(id))) return
    byRegion.set(String(id), i)
    low = Math.min(low, value)
    high = Math.max(high, value)
  })
  const areas = data.map(({ id, label, value, color }, i) => {
    const region = map.byId.get(String(id))
    const p = region ? screen(region) : { x: 0, y: 0 }
    const disabled = byRegion.get(String(id)) !== i
    const t =
      low === high || disabled
        ? 0.5
        : Number.isFinite(high - low)
          ? (value - low) / (high - low)
          : (value / 2 - low / 2) / (high / 2 - low / 2)
    const fill = color ?? tint(ramp, t)
    const text = chartValue(value, options)
    return {
      ...p,
      label: label ?? region?.label ?? String(id),
      fill,
      disabled,
      text,
      rows: [{ name: '数值', color: fill, value: text }],
    }
  })
  const pins = markers.map((p, i) => {
    const loc = map.locations[i]
    const pos = loc ? screen(loc) : { x: 0, y: 0 }
    const fill = p.color ?? '#e06839'
    const rows = [{ name: '经纬度', value: loc ? coord(p) : '—' }]
    return {
      ...pos,
      label: p.label,
      fill,
      disabled: !loc,
      rows:
        p.value === undefined
          ? rows
          : [{ name: '数值', value: chartValue(p.value, options), color: fill }, ...rows],
    }
  })
  const items = [...areas, ...pins]
  const pinColors = [...new Set(pins.filter((p) => !p.disabled).map((p) => p.fill))]
  const key = options.legend !== false && (
    <div className="yg-scale" role="group" aria-label="图例">
      {byRegion.size > 0 && (
        <>
          <span>{chartValue(low, options)}</span>
          <i
            style={{
              background: low === high ? tint(ramp, 0.5) : 'linear-gradient(90deg,' + ramp.join(',') + ')',
            }}
          />
          {low !== high && <span>{chartValue(high, options)}</span>}
        </>
      )}
      {pinColors.length > 0 && (
        <span className="yg-symbol">
          <span aria-hidden>
            {pinColors.slice(0, 3).map((color) => (
              <i key={color} style={{ background: color }} />
            ))}
          </span>
          标记点
        </span>
      )}
    </div>
  )
  return (
    <ChartFrame
      sizeRef={atlas.ref}
      height={height}
      items={items}
      hitTest={atlas.hitTest}
      options={{ 'aria-label': '地图', ...options }}
      legend={footer(atlas, key)}
    >
      {({ active }) => (
        <Ocean atlas={atlas}>
          <g transform={atlas.transform} fillRule="evenodd" strokeLinejoin="round">
            {map.regions.map(({ id, d }, i) => {
              const index = byRegion.get(id)
              return (
                <path
                  key={i}
                  data-yg-index={index}
                  d={d}
                  className="yg-land"
                  fill={index === undefined ? '#cbddd9' : areas[index].fill}
                  vectorEffect="non-scaling-stroke"
                  opacity={active !== null && active < data.length && active !== index ? 0.7 : 1}
                />
              )
            })}
            {active !== null && active < data.length && (
              <path
                d={map.byId.get(String(data[active].id))?.d}
                fill="none"
                stroke="#142f64"
                strokeWidth="2.2"
                pointerEvents="none"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </g>
          {pins.map(({ x, y, fill, disabled }, i) =>
            disabled ? null : (
              <g key={i} data-yg-index={data.length + i} transform={'translate(' + x + ',' + y + ')'}>
                <circle r={14} fill="transparent" />
                {active === data.length + i && (
                  <circle className="yg-pulse" fill={fill} fillOpacity=".28" r={12} />
                )}
                <circle
                  className="yg-pin"
                  fill={fill}
                  r={active === data.length + i ? 7 : 5}
                  stroke="#fff"
                  strokeWidth="2"
                />
              </g>
            ),
          )}
          {(showLabels || showValues) && (
            <Labels
              atlas={atlas}
              labels={[
                ...pins.flatMap((p, i) =>
                  p.disabled || !showLabels
                    ? []
                    : [{ ...p, text: p.label, index: data.length + i, point: true }],
                ),
                ...areas.flatMap((p, i) =>
                  p.disabled
                    ? []
                    : [
                        {
                          ...p,
                          text: showLabels ? p.label : p.text,
                          index: i,
                          value: showLabels && showValues ? p.text : undefined,
                        },
                      ],
                ),
              ]}
            />
          )}
        </Ocean>
      )}
    </ChartFrame>
  )
}

export function FlyLineChart({
  points,
  routes,
  curvature = 0.24,
  duration = 2200,
  showTrail = true,
  showLabels = true,
  ...options
}: FlyLineChartProps) {
  const atlas = useAtlas(options, points)
  const { map, height, width, screen } = atlas
  const [bend] = useChartTween(
    [Number.isFinite(curvature) ? bound(curvature, -1, 1) : 0.24],
    options.animated,
    atlas.ref,
  )
  const ms = Number.isFinite(duration) ? bound(duration, 360, 30000) : 2200
  const byId = new Map<string, (typeof map.locations)[number]>()
  for (const p of map.locations) if (p) byId.set(p.id, byId.has(p.id) ? null : p)
  let max = 0
  const lines = routes.map(({ source, target, value, color, label }, i) => {
    const a = byId.get(source),
      b = byId.get(target)
    if (!a || !b || (a.x === b.x && a.y === b.y) || !Number.isFinite(value) || value <= 0) return null
    const path = arcFor(a, b, bend, width, height, screen)
    max = Math.max(max, value)
    const fill = color ?? chartColor(i)
    return {
      ...path,
      source,
      target,
      fill,
      value,
      label: label ?? a.label + ' → ' + b.label,
      rows: [
        { name: '流量', value: chartValue(value, options), color: fill },
        { name: '起点', value: a.label },
        { name: '终点', value: b.label },
      ],
    }
  })
  const items = lines.map((l) => l ?? { x: 0, y: 0, label: '', rows: [], disabled: true })
  const widths = useChartTween(
    lines.map((l) => (l ? 1.1 + 3.2 * Math.sqrt(l.value / max) : 0)),
    options.animated,
    atlas.ref,
  )
  const key = options.legend !== false && (
    <div className="yg-scale" role="group" aria-label="图例">
      <span className="yg-symbol">
        <i />
        站点
      </span>
      <span className="yg-arrow">流向 · 线宽表示流量</span>
    </div>
  )
  return (
    <ChartFrame
      sizeRef={atlas.ref}
      height={height}
      items={items}
      hitTest={atlas.hitTest}
      options={{ 'aria-label': '飞线图', ...options }}
      legend={footer(atlas, key)}
    >
      {({ active }) => {
        const line = active === null ? null : lines[active]
        return (
          <Ocean atlas={atlas}>
            {lines.map((l, i) => {
              if (!l) return null
              const muted = active !== null && active !== i,
                thick = widths[i] + (i === active ? 1.1 : 0)
              const timing = { animationDuration: ms + 'ms', animationDelay: -i * ms * 0.27 + 'ms' }
              return (
                <g
                  className="yg-flight"
                  data-yg-index={i}
                  key={i}
                  opacity={muted ? 0.55 : 1}
                  fill="none"
                  strokeLinecap="round"
                >
                  <path stroke="transparent" strokeWidth="17" d={l.d} />
                  <path d={l.d} stroke="#fff" strokeWidth={thick + 2} opacity=".72" />
                  <path d={l.d} stroke={l.fill} strokeWidth={thick} />
                  {showTrail && (
                    <g pointerEvents="none" className="yg-trail">
                      <path
                        pathLength="100"
                        d={l.d}
                        stroke={l.fill}
                        strokeWidth={thick + 5}
                        strokeDasharray="9 91"
                        opacity=".36"
                        style={timing}
                      />
                      <path
                        pathLength="100"
                        d={l.d}
                        stroke="#fff"
                        strokeWidth={Math.max(1.6, thick * 0.75)}
                        strokeDasharray=".4 99.6"
                        style={timing}
                      />
                    </g>
                  )}
                  <path
                    d="M-5 -5L6 0L-5 5Z"
                    stroke="#fff"
                    strokeWidth=".8"
                    fill={l.fill}
                    transform={'translate(' + l.tx + ' ' + l.ty + ') rotate(' + l.angle + ')'}
                  />
                </g>
              )
            })}
            {map.locations.map((p, i) => {
              if (!p) return null
              const selected = line && (line.source === p.id || line.target === p.id)
              const pos = screen(p)
              const fill = selected ? line.fill : (p.color ?? '#173b75')
              const index = selected
                ? active
                : lines.findIndex((l) => l?.target === p.id || l?.source === p.id)
              return (
                <g
                  key={i}
                  transform={'translate(' + pos.x + ' ' + pos.y + ')'}
                  data-yg-index={index === null || index < 0 ? undefined : index}
                >
                  <circle r="9" fill={fill} fillOpacity=".15" />
                  {selected && <circle className="yg-pulse" r={11} fill={fill} fillOpacity=".3" />}
                  <circle
                    className="yg-pin"
                    r={selected ? 6 : 4.8}
                    fill={fill}
                    stroke="#fff"
                    strokeWidth="2"
                  />
                </g>
              )
            })}
            {showLabels && (
              <Labels
                atlas={atlas}
                labels={map.locations.flatMap((p) =>
                  p ? [{ ...screen(p), text: p.label, point: true }] : [],
                )}
              />
            )}
          </Ocean>
        )
      }}
    </ChartFrame>
  )
}
