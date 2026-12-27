import { useState } from 'react'
import { AudioLines, ArrowRight } from 'lucide-react'
import { Card, ChordChart, Segmented, Button } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 14,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const shows = ['周五', '周六', '周日']
const stage = ['原野', '海浪', '星轨', '萤火'].map((label, i) => ({
  id: 'abcd'[i],
  label,
  color: ['#9360d7', '#336cdb', '#1d9aa9', '#dc587d'][i],
}))
const pairs = ['ab', 'ac', 'ad', 'bc', 'bd', 'ba', 'cd', 'ca', 'cb', 'da', 'db', 'dc']
export default function StageChord() {
  const [night, set] = useState('周五'),
    [index, pick] = useState(2)
  const day = shows.indexOf(night)
  const start = stage[index]
  const links = pairs.map(([source, target], i) => ({
    source,
    target,
    value: Math.round(68 + 52 * Math.sin(7 * i + day * 2) + day * 8),
  }))
  const streams = links.filter((l) => l.source === start.id).sort((a, b) => b.value - a.value)
  const total = streams.reduce((n, l) => n + l.value, 0)
  return (
    <Card style={grid}>
      <div style={row}>
        <AudioLines size={20} color="#8754c4" />
        <strong style={{ marginRight: 'auto' }}>夜场音乐节</strong>
        <Segmented aria-label="演出日" options={shows} value={night} onChange={set} />
      </div>
      <ChordChart
        aria-label="音乐节串场流向"
        nodes={stage}
        links={links}
        legend={false}
        selected={index}
        onSelect={pick}
        ringWidth={17}
        height={270}
        unit=" 人"
      />
      <div style={{ ...panel, ...grid, gap: 11 }}>
        <div style={row}>
          <strong style={{ marginRight: 'auto' }}>从{start.label}出发</strong>
          <span style={quiet}>{total} 人转场</span>
        </div>
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.stage22-level{transition:width .55s var(--yuani-ease-out)}}'
          }
        </style>
        {streams.map(({ target, value }) => {
          const destination = stage.findIndex((s) => s.id === target)
          const end = stage[destination]
          return (
            <div key={target} style={{ ...row, flexWrap: 'nowrap' }}>
              <Button
                variant="secondary"
                onClick={() => pick(destination)}
                aria-label={'前往' + end.label + '舞台'}
              >
                {end.label}
                <ArrowRight size={13} />
              </Button>
              <div style={{ flex: 1, height: 8, borderRadius: 6, background: 'var(--yuani-border)' }}>
                <div
                  className="stage22-level"
                  style={{
                    width: (value / total) * 100 + '%',
                    height: '100%',
                    borderRadius: 6,
                    background: end.color,
                  }}
                />
              </div>
              <span style={{ fontSize: 13, minWidth: 43, textAlign: 'right' }}>{value} 人</span>
            </div>
          )
        })}
      </div>
      <span style={quiet}>按去向人数排序，点舞台名可继续跟踪转场路线。</span>
    </Card>
  )
}
