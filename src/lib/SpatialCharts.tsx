import { useId, useRef, useState, type PointerEvent, type SyntheticEvent } from 'react'
import { RotateCcw, RotateCw, Box } from 'lucide-react'
import {
  ChartFrame,
  chartColor,
  chartValue,
  useChartSize,
  useChartLegend,
  useChartTween,
  type ChartOptions,
  type ChartSeries,
} from './ChartFrame.tsx'
import { bound, polar, sector, tau } from './hierarchyGeometry.ts'
import { compactNumber, textWidth } from './cartesianGeometry.ts'
import { radialPath, captions, barScene } from './spatialGeometry.ts'

type SpatialOptions = ChartOptions & {
  labels: readonly string[]
  series: readonly ChartSeries[]
  max?: number
  grid?: boolean
  showLabels?: boolean
}
export type PolarChartProps = SpatialOptions & {
  mode?: 'line' | 'area' | 'bar'
  innerRadius?: number
  startAngle?: number
  levels?: number
  showPoints?: boolean
}
export type Bar3DChartProps = SpatialOptions & {
  rotation?: number
  elevation?: number
  rotatable?: boolean
  showPresets?: boolean
  onVisibilityChange?: (visible: readonly boolean[]) => void
  gap?: number
  showValues?: boolean
}
const degree = tau / 360
const valid = (v: number | null | undefined): v is number => v != null && Number.isFinite(v) && v >= 0

function useSeries(
  { labels, series, max, legend, animated, height }: SpatialOptions,
  onVisibilityChange?: Bar3DChartProps['onVisibilityChange'],
) {
  const size = useChartSize(height)
  const rows = series.map(({ name, color, values }, i) => ({
    name,
    color: color ?? chartColor(i),
    disabled: !labels.some((_, j) => valid(values[j])),
  }))
  const { visible, legend: key } = useChartLegend(rows, legend, onVisibilityChange)
  const values = series.flatMap((s) => labels.map((_, i) => s.values[i]))
  // Legend changes never change the scale or the original index of a cell.
  const peak = values.reduce<number>((n, v) => (valid(v) && v > n ? v : n), 0)
  const limit = max !== undefined && max > 0 && Number.isFinite(max) ? max : peak || 1
  const ratios = useChartTween(
    values.map((v, i) => (valid(v) && visible[Math.floor(i / labels.length)] ? Math.min(1, v / limit) : 0)),
    animated,
    size.ref,
  )
  return { ...size, rows, visible, legend: key, values, ratios, limit }
}

export function PolarChart(props: PolarChartProps) {
  const {
    labels,
    series,
    mode = 'area',
    startAngle = 0,
    innerRadius = 0.12,
    levels = 4,
    grid = true,
    showLabels = true,
    showPoints = true,
    max: _max,
    ...options
  } = props
  const { rows, visible, legend, ref, width, height, ratios, limit } = useSeries(props)
  const count = labels.length,
    step = tau / Math.max(1, count)
  const divisions = Math.round(bound(levels, 2, 6, 4))
  const x = width / 2,
    y = height / 2
  const hasLabels = showLabels && width >= 165 && height > 140
  const pad = hasLabels
    ? Math.min(
        width * 0.2,
        80,
        labels.reduce((a, s) => Math.max(a, textWidth(s) + 11), 24),
      )
    : 10
  const radius = Math.max(5, Math.min(x - pad, y - (hasLabels ? 23 : 8)))
  const [start, hole] = useChartTween(
    [(Number.isFinite(startAngle) ? startAngle % 360 : 0) * degree, bound(innerRadius, 0, 0.65, 0.12)],
    options.animated,
    ref,
  )
  const inner = radius * hole
  const angles = labels.map((_, i) => start + i * step)
  const distance = (i: number, j: number) => inner + (radius - inner) * ratios[j * count + i]
  const items = labels.map((label, i) => {
    const values = series.flatMap((s, j) =>
      visible[j] && valid(s.values[i])
        ? [{ name: s.name, color: rows[j].color, value: chartValue(s.values[i]!, options) }]
        : [],
    )
    const [dx, dy] = polar(
      angles[i],
      rows.reduce((m, _, j) => (visible[j] ? Math.max(m, distance(i, j)) : m), inner),
    )
    return { x: x + dx, y: y + dy, label, rows: values, disabled: !values.length }
  })
  const paths = series.map((s, j) =>
    mode === 'bar'
      ? null
      : radialPath(
          labels.map((_, i) => (valid(s.values[i]) ? distance(i, j) : null)),
          start,
          inner,
        ),
  )
  const measured = captions(width, height)
  const spacing = Math.max(1, Math.ceil((count * 29) / (tau * (radius + 14))))
  const names = hasLabels
    ? angles.map((angle, i) => {
        if (i % spacing !== 0) return null
        const [lx, ly] = polar(angle, radius + 14)
        const w = Math.min(textWidth(labels[i]), pad * 1.16)
        return measured(labels[i], [x + lx + Math.sin(angle) * w * 0.44, y + ly], pad * 1.16)
      })
    : []
  // Choose one legible scale direction from the final measurements, keeping
  // the scale stable while the plotted radii move to their new positions.
  const guideAngles = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6].slice(0, count)
  const initialAngle = (Number.isFinite(startAngle) ? startAngle % 360 : 0) * degree
  const finalInner = radius * bound(innerRadius, 0, 0.65, 0.12)
  const markers =
    grid && mode !== 'bar'
      ? series.flatMap((s, j) =>
          visible[j]
            ? labels.flatMap((_, i) => {
                const value = s.values[i]
                return valid(value)
                  ? [
                      polar(
                        initialAngle + i * step,
                        finalInner + (radius - finalInner) * Math.min(value / limit, 1),
                      ),
                    ]
                  : []
              })
            : [],
        )
      : []
  const freeAngle = markers.length
    ? guideAngles.find((k) => {
        for (let t = 1; t <= divisions; t++) {
          const [cx, cy] = polar(
            initialAngle + (k + 0.5) * step,
            finalInner + ((radius - finalInner) * t) / divisions,
          )
          if (markers.some(([px, py]) => Math.abs(cx - px) < 18 && Math.abs(cy - py) < 11)) return false
        }
        return true
      })
    : undefined
  const axis = start + (freeAngle === undefined ? Math.min(step / 2, 0.48) : (freeAngle + 0.5) * step)
  const ticks = Array.from({ length: divisions }, (_, i) => {
    const t = (i + 1) / divisions
    const r = inner + (radius - inner) * t
    const [dx, dy] = polar(axis, r)
    const label = grid
      ? measured(compactNumber(limit * t), [x + dx, y + dy], Math.min(65, radius * 0.6))
      : null
    return { r, label }
  })
  function hitTest(px: number, py: number) {
    const dx = px - x,
      dy = py - y,
      r = Math.hypot(dx, dy)
    if (hasLabels) {
      const nearest = names.findIndex(
        (n) => n && Math.abs(n.x - px) < textWidth(n.text) / 2 + 4 && Math.abs(n.y - 4 - py) < 10,
      )
      if (nearest >= 0) return nearest
    }
    if (r > radius + 9 || r < Math.max(1, inner - 6)) return null
    const theta = (Math.atan2(dx, -dy) - start + step / 2 + 2 * tau) % tau
    return Math.min(count - 1, Math.floor(theta / step))
  }
  const band = (step * 0.8) / Math.max(1, series.length)
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      legend={legend}
      items={items}
      options={{ 'aria-label': '极坐标图', ...options }}
      hitTest={hitTest}
    >
      {({ active }) => (
        <svg className="yuani-polar" width={width} height={height} aria-hidden>
          <g transform={'translate(' + x + ' ' + y + ')'}>
            {grid && (
              <g className="ys-grid" fill="none">
                {ticks.map(({ r }, i) => (
                  <circle key={i} r={r} strokeDasharray={i === divisions - 1 ? undefined : '2 4'} />
                ))}
                {inner > 0 && <circle r={inner} />}
                {angles.map((angle, i) => (
                  <path key={i} d={'M' + polar(angle, inner) + 'L' + polar(angle, radius)} />
                ))}
              </g>
            )}
            {active !== null && (
              <g key={active} className="ys-focus">
                <path
                  d={sector(angles[active] - step / 2, angles[active] + step / 2, inner, radius + 4)}
                  fill="var(--yuani-primary)"
                  opacity={0.08}
                />
                {mode !== 'bar' && (
                  <path
                    d={'M' + polar(angles[active], inner) + 'L' + polar(angles[active], radius + 4)}
                    stroke="var(--yuani-primary)"
                    strokeOpacity={0.62}
                    strokeDasharray="3 3"
                  />
                )}
              </g>
            )}
            {paths.map(
              (path, j) =>
                path &&
                mode === 'area' && (
                  <path
                    key={j}
                    className="ys-fill"
                    d={path.area}
                    fill={rows[j].color}
                    fillOpacity={0.17}
                    fillRule="evenodd"
                  />
                ),
            )}
            {series.map((s, j) => {
              const path = paths[j],
                color = rows[j].color
              return (
                <g key={mode + j} fill={color} className="ys-series" opacity={visible[j] ? 1 : 0}>
                  {path && (
                    <path
                      d={path.line}
                      stroke={color}
                      strokeWidth={2.25}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                      className="ys-curve"
                    />
                  )}
                  {angles.map((theta, i) => {
                    if (!valid(s.values[i])) return null
                    const r = distance(i, j),
                      focus = active === i
                    if (mode === 'bar') {
                      const from = theta - step * 0.4 + j * band
                      return (
                        <path
                          key={i}
                          d={sector(from + band * 0.04, from + band * 0.96, inner, r)}
                          className="ys-wedge"
                          opacity={focus || active === null ? 1 : 0.72}
                        />
                      )
                    }
                    if (
                      !showPoints &&
                      !focus &&
                      (valid(s.values[(i + 1) % count]) || valid(s.values[(i + count - 1) % count]))
                    )
                      return null
                    const [cx, cy] = polar(theta, r)
                    return (
                      <g key={i}>
                        {focus && <circle className="ys-halo" cx={cx} cy={cy} r={9} opacity={0.16} />}
                        <circle
                          className="ys-point"
                          cx={cx}
                          cy={cy}
                          r={focus ? 4.7 : 3.4}
                          stroke="var(--yuani-surface)"
                          strokeWidth={1.5}
                        />
                      </g>
                    )
                  })}
                </g>
              )
            })}
          </g>
          <g className="ys-ticks">
            {ticks.map(
              ({ label }, i) =>
                label && (
                  <text key={i} x={label.x} y={label.y}>
                    {label.text}
                  </text>
                ),
            )}
          </g>
          <g className="ys-labels">
            {names.map(
              (name, i) =>
                name && (
                  <text key={i} x={name.x} y={name.y} data-current={i === active}>
                    {name.text}
                  </text>
                ),
            )}
          </g>
        </svg>
      )}
    </ChartFrame>
  )
}
const presets = [
  { name: '立体', yaw: -32, pitch: 27 },
  { name: '正面', yaw: 0, pitch: 27 },
  { name: '俯看', yaw: 0, pitch: 65 },
]
const normalize = (angle: number) => (((angle % 360) + 540) % 360) - 180
// Keep the camera continuous across ±180°; presets and reset never take the long way around.
const nearestYaw = (from: number, to: number) => from + normalize(to - from)
function useCamera(
  rotation: number,
  elevation: number,
  rotatable: boolean,
  animated: boolean,
  showPresets: boolean,
  host: { current: Element | null },
) {
  const initial = Number.isFinite(rotation) ? rotation % 360 : -32
  const pitch = bound(elevation, 8, 65, 27)
  const [view, turn] = useState({ base: initial, basePitch: pitch, yaw: initial, pitch })
  const [origin] = useState({ yaw: initial, pitch })
  const [dragging, drag] = useState(false)
  const down = useRef<{ id: number; x: number; yaw: number; moved: boolean } | null>(null)
  const suppress = useRef(false)
  const target = useRef<number | null>(null)
  const changed = view.base !== initial
  const desired = rotatable && !changed ? view.yaw : nearestYaw(view.yaw, initial)
  const altitude = rotatable && !changed && view.basePitch === pitch ? view.pitch : pitch
  const update = (degrees: number, angle = altitude) =>
    turn({ base: initial, basePitch: pitch, yaw: degrees, pitch: angle })
  if (changed || view.basePitch !== pitch || view.yaw !== desired || view.pitch !== altitude) update(desired)
  const [offset, tilt] = useChartTween(
    [desired - origin.yaw, altitude - origin.pitch],
    animated && !dragging,
    host,
  )
  const yaw = origin.yaw + offset
  const locate = (e: SyntheticEvent<SVGSVGElement>) => {
    const attr = (e.target as Element).closest('[data-ys-index]')?.getAttribute('data-ys-index')
    target.current = attr == null ? null : Number(attr)
  }
  const press = (e: PointerEvent<SVGSVGElement>) => {
    locate(e)
    if (!e.isPrimary || e.button !== 0) return
    suppress.current = false
    down.current = rotatable ? { id: e.pointerId, x: e.clientX, yaw, moved: false } : null
  }
  const pan = (e: PointerEvent<SVGSVGElement>) => {
    const d = down.current
    if (!d || d.id !== e.pointerId || !e.buttons || !rotatable) {
      locate(e)
      return
    }
    const dx = e.clientX - d.x
    if (!d.moved) {
      if (Math.abs(dx) < 5) {
        locate(e)
        return
      }
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
      drag(true)
    }
    target.current = null
    update(d.yaw + (dx * 180) / Math.max(200, e.currentTarget.clientWidth))
  }
  const release = (e: PointerEvent<SVGSVGElement>) => {
    if (down.current?.id !== e.pointerId) return
    suppress.current = down.current.moved
    down.current = null
    drag(false)
  }
  const events = {
    onPointerDownCapture: press,
    onPointerMoveCapture: pan,
    onPointerUpCapture: release,
    onPointerCancelCapture: release,
    onClickCapture: (e: SyntheticEvent<SVGSVGElement>) => {
      if (suppress.current) {
        suppress.current = false
        target.current = null
        e.stopPropagation()
      } else locate(e)
    },
  }
  const isAt = (degrees: number, angle: number) =>
    Math.abs(normalize(desired - degrees)) < 0.001 && Math.abs(altitude - angle) < 0.001
  const rotate = (to: number, angle: number) => update(nearestYaw(yaw, to), angle)
  const controls = rotatable && (
    <div className="ys-toolbar">
      {showPresets && (
        <div className="ys-presets" role="group" aria-label="预设视角">
          {presets.map((p) => (
            <button
              key={p.name}
              type="button"
              aria-pressed={isAt(p.yaw, p.pitch)}
              title={'水平 ' + p.yaw + '° · 俯视 ' + p.pitch + '°'}
              onClick={() => rotate(p.yaw, p.pitch)}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}
      <div className="ys-camera" role="group" aria-label="柱图视角">
        <button type="button" aria-label="向左旋转" title="向左旋转 20°" onClick={() => update(desired - 20)}>
          <RotateCcw size={15} />
        </button>
        <span aria-live={dragging ? 'off' : 'polite'}>{Math.round(normalize(desired))}°</span>
        <button type="button" aria-label="向右旋转" title="向右旋转 20°" onClick={() => update(desired + 20)}>
          <RotateCw size={15} />
        </button>
        <button
          type="button"
          aria-label="重置视角"
          title="重置视角"
          disabled={isAt(initial, pitch)}
          onClick={() => rotate(initial, pitch)}
        >
          <Box size={15} />
        </button>
      </div>
    </div>
  )
  return {
    yaw: yaw * degree,
    pitch: (tilt + origin.pitch) * degree,
    dragging,
    events,
    controls,
    hit: () => target.current,
  }
}

export function Bar3DChart(props: Bar3DChartProps) {
  const {
    labels,
    series,
    rotation = -32,
    elevation = 27,
    rotatable = true,
    showPresets = true,
    onVisibilityChange,
    grid = true,
    showLabels = true,
    showValues = false,
    gap = 0.26,
    max: _max,
    ...options
  } = props
  const { rows, values, visible, legend, ref, width, height, ratios, limit } = useSeries(
    props,
    onVisibilityChange,
  )
  const id = useId()
  const camera = useCamera(rotation, elevation, rotatable, options.animated !== false, showPresets, ref)
  const n = labels.length
  const margin = showLabels && width >= 165 ? Math.min(width * 0.13, 34) : grid ? 22 : 9
  const scene = barScene(width, height, n, series.length, camera.yaw, camera.pitch, margin, showValues)
  const { floor, at, a, b, wall, left, unit, cos, sin, cameraHeight } = scene
  const half = (1 - bound(gap, 0.05, 0.8, 0.26)) / 2
  const columns = ratios.map((v, i) => scene.column(i, v, half))
  const items = columns.map(({ index, center: [x, y] }) => {
    const row = Math.floor(index / n)
    const v = values[index]
    return {
      x,
      y,
      label: labels[index % n],
      disabled: !visible[row] || !valid(v),
      rows: [{ name: rows[row].name, color: rows[row].color, value: chartValue(v ?? NaN, options) }],
    }
  })
  const ordered = columns.filter(({ index }) => valid(values[index])).sort((l, r) => l.depth - r.depth)
  const footer =
    legend || camera.controls ? (
      <div className="ys-footer">
        {legend}
        {camera.controls}
      </div>
    ) : null
  const sections = cameraHeight < 75 ? 2 : 4
  const dx = half * unit * (Math.abs(sin) + Math.abs(cos))
  const dy = dx * Math.sin(camera.pitch)
  return (
    <ChartFrame
      sizeRef={ref}
      height={height}
      items={items}
      columns={n}
      options={{ 'aria-label': '3D 柱状图', ...options }}
      hitTest={camera.hit}
      legend={footer}
    >
      {({ active }) => {
        const focus = active === null ? null : columns[active]
        // Use one collision map. Place the current value before the axes, then
        // reserve remaining space for the optional labels, front row first.
        const measured = captions(width, height)
        const annotate = ({ index, center: [cx, cy] }: (typeof columns)[number]) => {
          const text = options.formatValue ? items[index].rows[0].value : compactNumber(values[index]!)
          const label = measured(text, [cx, cy - dy - 10], index === active ? 86 : 56)
          return (
            label && (
              <text key={index} x={label.x} y={label.y} data-ys-index={index} data-current={index === active}>
                {label.text}
              </text>
            )
          )
        }
        const selectedValue = focus && annotate(focus)
        const ticks = grid
          ? Array.from({ length: sections + 1 }, (_, i) => {
              const t = i / sections
              return {
                points: wall(t),
                label: measured(compactNumber(t * limit), [left[0] - 16, left[1] - t * cameraHeight], 54),
              }
            })
          : []
        const names =
          showLabels && width >= 165
            ? [...labels, ...rows.map((r) => r.name)].map((name, i) => {
                if (i >= n && !visible[i - n]) return null
                const pos = scene.label(i < n ? i : i - n, i >= n)
                return measured(name, pos, bound(unit, 42, 66, 40))
              })
            : []
        const annotations =
          showValues &&
          ordered
            .filter((c) => c.index !== active && !items[c.index].disabled)
            .reverse()
            .map(annotate)
        return (
          <svg
            className="yuani-bars3d"
            width={width}
            height={height}
            aria-hidden
            data-rotatable={rotatable}
            data-dragging={camera.dragging}
            {...camera.events}
          >
            <defs>
              {rows.map(({ color }, i) => (
                <linearGradient key={i} id={id + i} x1="0" x2="0" y1="0" y2="1">
                  <stop stopColor={color} />
                  <stop offset="1" stopColor={'color-mix(in srgb,' + color + ' 77%, #142956)'} />
                </linearGradient>
              ))}
            </defs>
            <polygon points={floor} fill="var(--yuani-canvas)" stroke="var(--yuani-border)" />
            {grid && (
              <g className="ys-grid" fill="none">
                {ticks.map((tick, i) => (
                  <polyline key={i} points={tick.points} strokeDasharray={i ? '3 4' : undefined} />
                ))}
                {labels.map((_, i) => (
                  <path key={i} d={'M' + at(i - a, -b) + 'L' + at(i - a, b)} />
                ))}
                {series.map((_, i) => (
                  <path key={i} d={'M' + at(-a, i - b) + 'L' + at(a, i - b)} />
                ))}
              </g>
            )}
            {focus && grid && (
              <polyline
                points={focus.guide}
                stroke={rows[Math.floor(focus.index / n)].color}
                strokeWidth={1.5}
                strokeDasharray="3 3"
                fill="none"
                pointerEvents="none"
              />
            )}
            <g className="ys-ticks">
              {ticks.map(
                ({ label }, i) =>
                  label && (
                    <text key={i} x={label.x} y={label.y}>
                      {label.text}
                    </text>
                  ),
              )}
            </g>
            <g className="ys-labels">
              {names.map(
                (name, i) =>
                  name && (
                    <text
                      key={i}
                      x={name.x}
                      y={name.y}
                      data-current={
                        active !== null && (i < n ? i === active % n : i - n === Math.floor(active / n))
                      }
                    >
                      {name.text}
                    </text>
                  ),
              )}
            </g>
            {ordered.map(({ index, xFace, zFace, top, floor, depth, center }) => {
              const j = Math.floor(index / n)
              const { color } = rows[j]
              const current = index === active
              const light = sin * cos > 0 ? '#0c2255' : '#fff'
              // Only fade columns in front of and overlapping the selected one.
              // Leave pointer hit testing on the real objects during rotation.
              const covers =
                focus &&
                depth > focus.depth &&
                Math.abs(center[0] - focus.center[0]) < dx * 2 &&
                center[1] - dy < focus.foot[1] + dy
              return (
                <g
                  key={index}
                  className="ys-block"
                  data-ys-index={index}
                  pointerEvents={visible[j] ? 'auto' : 'none'}
                  opacity={!visible[j] ? 0 : current || active === null ? 1 : covers ? 0.32 : 0.88}
                >
                  <polygon points={floor} fill={color} opacity=".12" />
                  <g fill={'url(#' + id + j + ')'}>
                    <polygon points={xFace} />
                    <polygon points={zFace} />
                  </g>
                  <polygon points={xFace} fill={light} opacity={0.21 * Math.abs(cos)} />
                  <polygon
                    points={zFace}
                    fill={sin * cos > 0 ? '#fff' : '#0c2255'}
                    opacity={0.21 * Math.abs(sin)}
                  />
                  <polygon
                    points={top}
                    fill={'color-mix(in srgb,' + color + ' 64%, white)'}
                    stroke={current ? 'var(--yuani-text)' : color}
                    strokeWidth={current ? 1.6 : 0.65}
                    strokeLinejoin="round"
                  />
                </g>
              )
            })}
            {focus && (
              <g className="ys-selection" fill="none" pointerEvents="none" strokeLinejoin="round">
                <polygon points={focus.top} stroke="var(--yuani-surface)" strokeWidth={3} />
                <polygon points={focus.top} stroke="var(--yuani-text)" strokeWidth={1.45} />
              </g>
            )}
            <g className="ys-labels ys-amounts">
              {annotations}
              {selectedValue}
            </g>
          </svg>
        )
      }}
    </ChartFrame>
  )
}
