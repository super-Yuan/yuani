import { useState } from 'react'
import { AudioWaveform, RotateCcw } from 'lucide-react'
import { Card, RadarChart, Slider, Segmented, Button } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const labels = ['亮度', '厚度', '空间', '力度', '颗粒', '温度']
const modes = ['晨雾', '暖木', '霓虹']
const palettes = ['#237a93', '#b45a36', '#6d58c1']
const presets = [
  [85, 36, 92, 54, 23, 71],
  [48, 87, 60, 38, 58, 94],
  [90, 69, 45, 91, 73, 32],
]

export default function MusicRadar() {
  const [mode, switchMode] = useState(modes[0])
  const [i, choose] = useState(0)
  const [profiles, write] = useState(presets)
  const current = modes.indexOf(mode)
  const values = profiles[current],
    color = palettes[current]
  const changed = values.some((n, j) => presets[current][j] !== n)
  function edit(next: number[]) {
    write(profiles.map((s, j) => (j === current ? next : s)))
  }
  return (
    <Card style={grid}>
      <style>{`@media(prefers-reduced-motion:no-preference){.timbre-samples rect{transition:y .28s var(--yuani-ease-out),height .28s var(--yuani-ease-out),fill .3s}}`}</style>
      <div style={row}>
        <AudioWaveform size={19} color={color} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>音色实验室</strong>
        <Segmented aria-label="音色预设" options={modes} value={mode} onChange={switchMode} />
      </div>
      <RadarChart
        aria-label="音色参数"
        height={262}
        labels={labels}
        max={100}
        levels={4}
        legend={false}
        selected={i}
        onSelect={choose}
        series={[{ name: mode, values, color }]}
      />
      <div style={{ ...grid, gap: 10 }}>
        <svg
          className="timbre-samples"
          aria-hidden
          width="100%"
          height={42}
          viewBox="0 0 404 42"
          preserveAspectRatio="none"
        >
          {Array.from({ length: 60 }, (_, j) => {
            const amplitude = values[Math.floor(j / 10)] * 0.16
            const h = 2 + amplitude * (1 + Math.cos(((j % 10) - 4.5) * 0.52))
            return (
              <rect
                key={j}
                x={j * 6.8}
                width={3}
                y={21 - h / 2}
                height={h}
                rx={1.5}
                fill={color}
                opacity={Math.floor(j / 10) === i ? 1 : 0.35}
              />
            )
          })}
        </svg>
        <label style={row}>
          <strong>{labels[i]}</strong>
          <Slider
            aria-label={labels[i] + '参数'}
            value={values[i]}
            onChange={(v) => edit(values.map((n, j) => (j === i ? v : n)))}
            style={{ flex: '1 1 96px' }}
          />
          <span style={{ ...muted, fontVariantNumeric: 'tabular-nums', width: 24, textAlign: 'right' }}>
            {values[i]}
          </span>
        </label>
      </div>
      <div style={row}>
        <span style={{ ...muted, flex: '1 1 165px' }}>选择维度后调节滑块，各预设分别保留修改。</span>
        <Button variant="secondary" disabled={!changed} onClick={() => edit(presets[current])}>
          <RotateCcw size={15} />
          还原音色
        </Button>
      </div>
    </Card>
  )
}
