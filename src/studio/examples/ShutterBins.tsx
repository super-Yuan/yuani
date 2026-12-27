import { useState } from 'react'
import { Aperture, RotateCcw } from 'lucide-react'
import { Card, Histogram, histogramBins, Slider, Button, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }

// Each pixel of this generated landscape supplies one sample.
const sky = new Map<number, string>()
const pixels = Array.from({ length: 168 * 38 }, (_, i) => {
  const x = i % 168,
    y = Math.floor(i / 168)
  const moon = Math.hypot(x - 116, y - 13)
  const far = 21 + 4 * Math.sin(x / 10) + 2 * Math.cos(x / 4)
  const near = 25 + 8 * Math.sin(x / 15 + 2) + 1.4 * Math.cos(x / 2)
  const shore = 37 + 6 * Math.sin(x / 9) - Math.abs(86 - x) * 0.1
  const luminance =
    y > shore
      ? 23
      : y > near
        ? 53 + y * 0.74
        : y > far
          ? 79 + y * 1.6
          : moon < 8
            ? 235
            : 110 + y * 2 + 65 * Math.exp(-moon / 30)
  const level = Math.round(luminance)
  sky.set(level, (sky.get(level) ?? '') + 'M' + x + ' ' + y + 'h1v1h-1z')
  return level
})
export default function ShutterBins() {
  const [ev, adjust] = useState(0)
  const [index, pick] = useState(1)
  const expose = (value: number) => Math.min(255, Math.round(value * 2 ** ev))
  const data = pixels.map(expose)
  const dark = data.filter((x) => x < 64).length
  const clipped = data.filter((x) => x === 255).length
  const share = (n: number) => ((100 * n) / pixels.length).toFixed(1) + '%'
  const settings = { min: 0, max: 256, bins: 16 }
  const bin = histogramBins(data, settings)[index]
  return (
    <Card style={stack}>
      <div style={row}>
        <Aperture size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>黑白曝光实验</strong>
        <Badge>{pixels.length} 像素</Badge>
      </div>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.shutter-level-21{transition:fill .22s var(--yuani-ease-out)}}'
        }
      </style>
      <svg
        role="img"
        aria-label="模拟黑白山景，琥珀色高亮选中亮度区间"
        width="100%"
        viewBox="0 0 168 38"
        shapeRendering="crispEdges"
        style={{ borderRadius: 12 }}
      >
        {Array.from(sky, ([level, path]) => {
          const n = expose(level)
          return (
            <path
              className="shutter-level-21"
              key={level}
              d={path}
              fill={n >= bin.low && n < bin.high ? '#e7a251' : 'rgb(' + n + ',' + n + ',' + n + ')'}
            />
          )
        })}
      </svg>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong>
          曝光 {ev > 0 ? '+' : ''}
          {ev} EV
        </strong>
        <Button variant="secondary" disabled={!ev} onClick={() => adjust(0)}>
          <RotateCcw size={15} />
          复原曝光
        </Button>
      </div>
      <Slider aria-label="模拟曝光补偿" value={ev} min={-2} max={2} step={0.25} onChange={adjust} />
      <div style={row}>
        <Badge>暗部 {share(dark)}</Badge>
        <Badge tone={clipped ? 'warning' : 'success'}>高光溢出 {share(clipped)}</Badge>
      </div>
      <Histogram
        aria-label="像素灰度占比"
        data={data}
        {...settings}
        mode="percent"
        unit=" 级"
        selected={index}
        onSelect={pick}
        gap={0}
        color="#6871b1"
      />
      <span style={quiet} aria-live="polite">
        亮度 {bin.low}–{bin.high - 1} · {bin.count} 个像素。选择柱体可在山景中以琥珀色标记对应像素。暗部为
        0–63 级，高光溢出按 255 级统计。
      </span>
    </Card>
  )
}
