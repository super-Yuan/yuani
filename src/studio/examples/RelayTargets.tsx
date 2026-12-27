import { useState, useEffect } from 'react'
import { Flag, Pause, Play, RotateCcw } from 'lucide-react'
import { Card, Button, BulletChart, Segmented, Slider } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const courses = { 滨海: 24, 林间: 36, 山谷: 48 }
export default function RelayTargets() {
  const [route, move] = useState<keyof typeof courses>('滨海'),
    [minute, seek] = useState(75),
    [playing, play] = useState(false),
    [index, pick] = useState(2)
  const length = courses[route],
    end = length * 6
  useEffect(() => {
    if (!playing) return
    if (minute >= end) {
      play(false)
      return
    }
    const t = setTimeout(() => seek((m) => Math.min(end, m + 6)), 560)
    return () => clearTimeout(t)
  }, [minute, playing, end])
  const data = ['逐风队', '星火队', '山雀队'].map((label, i) => ({
    label,
    value: Math.min(
      length,
      Math.round(
        (minute * 0.155 + 0.45 * (Math.sin(minute / 28 + i * 2 + length) - Math.sin(i * 2 + length))) * 10,
      ) / 10,
    ),
    target: Math.round((minute / 6) * 10) / 10,
    color: ['#3264c8', '#d4673a', '#168f78'][i],
  }))
  const leader = data.reduce((a, b) => (a.value >= b.value ? a : b))
  return (
    <Card style={grid}>
      <div style={row}>
        <Flag size={19} color="#2e69b2" />
        <strong style={{ marginRight: 'auto' }}>接力里程</strong>
        <Segmented
          aria-label="赛程"
          options={Object.keys(courses)}
          value={route}
          onChange={(v) => {
            move(v as keyof typeof courses)
            play(false)
            seek(60)
          }}
        />
      </div>
      <div style={panel}>
        <strong>
          {minute} 分钟 · {length} km
        </strong>
        <div style={row}>
          <Button
            aria-label="重新开始"
            variant="secondary"
            onClick={() => {
              play(false)
              seek(0)
            }}
          >
            <RotateCcw size={15} />
          </Button>
          <Button
            onClick={() => {
              if (minute === end) seek(0)
              play(!playing)
            }}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? '暂停' : '回放'}
          </Button>
        </div>
      </div>
      <Slider
        min={0}
        max={end}
        value={minute}
        step={3}
        aria-label="比赛时刻"
        onChange={(v) => {
          play(false)
          seek(v)
        }}
      />
      <BulletChart
        aria-label="三支队伍的完成里程"
        data={data}
        selected={index}
        onSelect={pick}
        max={length}
        unit=" km"
        ranges={[length / 3, (length * 2) / 3]}
        barWidth={15}
        height={230}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={quiet}>
          {minute
            ? data[index].label +
              ' · 距计划 ' +
              Math.abs(data[index].target - data[index].value).toFixed(1) +
              ' km'
            : '三队等待出发'}
        </span>
        <Button variant="secondary" disabled={!minute} onClick={() => pick(data.indexOf(leader))}>
          定位领先队伍
        </Button>
      </div>
    </Card>
  )
}
