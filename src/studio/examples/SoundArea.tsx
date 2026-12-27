import { useEffect, useState } from 'react'
import { AudioLines, Play, Pause } from 'lucide-react'
import { AreaChart, Card, Slider, Button, Segmented } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const labels = Array.from({ length: 41 }, (_, i) => i / 2 + ' s')
const piano = labels.map((_, i) => Math.round(12 + 64 * Math.exp(-(i % 5) / 2) + 17 * Math.cos(i * 0.8) ** 2))
const strings = labels.map((_, i) => Math.round(19 + 62 * Math.sin(i * 0.16) ** 2 + 10 * Math.cos(i * 0.8)))
export default function SoundArea() {
  const [mix, choose] = useState('叠加')
  const [keys, setKeys] = useState(82)
  const [bow, setBow] = useState(66)
  const [at, seek] = useState(0)
  const [play, toggle] = useState(false)
  const end = at === labels.length - 1
  useEffect(() => {
    if (!play) return
    if (end) {
      toggle(false)
      return
    }
    const tick = window.setTimeout(() => seek(at + 1), 500)
    return () => window.clearTimeout(tick)
  }, [play, at, end])
  const tracks = [
    { name: '钢琴', values: piano, color: '#7953c5', level: keys, set: setKeys },
    { name: '弦乐', values: strings, color: '#dc6780', level: bow, set: setBow },
  ]
  const visible = tracks.filter((t) => mix === '叠加' || mix === t.name)
  const series = visible.map((t) => ({ ...t, values: t.values.map((n) => Math.round((n * t.level) / 100)) }))
  return (
    <Card style={grid}>
      <div style={row}>
        <AudioLines size={20} color="#7953c5" />
        <strong style={{ marginRight: 'auto' }}>夜曲 · 排练混音</strong>
        <Segmented aria-label="音轨模式" options={['叠加', '钢琴', '弦乐']} value={mix} onChange={choose} />
      </div>
      <AreaChart
        aria-label="两轨相对振幅"
        height={195}
        unit="%"
        selected={at}
        onSelect={(i) => {
          seek(i)
          toggle(false)
        }}
        labels={labels}
        series={series}
        smooth={false}
        legend={false}
      />
      <div style={row}>
        <Button
          onClick={() => {
            if (end) seek(0)
            toggle(!play)
          }}
        >
          {play ? (
            <>
              <Pause size={15} />
              暂停
            </>
          ) : (
            <>
              <Play size={15} />
              {end ? '重新演示' : '演示包络'}
            </>
          )}
        </Button>
        <span style={{ ...quiet, marginLeft: 'auto', fontVariantNumeric: 'tabular-nums' }}>
          {labels[at]} / 20 s
        </span>
      </div>
      {visible.map((t) => (
        <div key={t.name} style={{ ...grid, gap: 8 }}>
          <div style={row}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: t.color }} />
            <strong style={{ marginRight: 'auto' }}>{t.name}</strong>
            <span style={quiet}>增益 {t.level}%</span>
          </div>
          <Slider aria-label={t.name + '增益'} min={0} max={100} value={t.level} onChange={t.set} />
        </div>
      ))}
    </Card>
  )
}
