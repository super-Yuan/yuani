import { useState } from 'react'
import { Timer, RotateCcw } from 'lucide-react'
import { Card, Segmented, ViolinChart, Button } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const weeks = ['首周', '次周', '第三周']
const names = ['凌青', '余川', '亦航', '江澈']
export default function SprintViolin() {
  const [week, set] = useState(weeks[0]),
    [index, pick] = useState(0),
    [replay, repeat] = useState(0)
  const day = weeks.indexOf(week)
  const data = names.map((name, i) => ({
    label: name,
    color: ['#2775bd', '#e0653d', '#7355b7', '#008879'][i],
    values: Array.from(
      { length: 15 },
      (_, k) =>
        +(
          11.45 +
          i * 0.06 -
          day * (0.04 + i * 0.017) +
          0.12 * Math.sin(i + k * 2.6) +
          (0.18 - 0.03 * day) * Math.cos(k + i + day)
        ).toFixed(2),
    ),
  }))
  const runner = data[index]
  const best = Math.min(...runner.values)
  const splits = [0.31, 0.55, 0.77, 1]
  const start = (i: number) => {
    pick(i)
    repeat((n) => n + 1)
  }
  return (
    <Card style={grid}>
      <div style={row}>
        <Timer size={20} color="#3080bb" />
        <strong style={{ marginRight: 'auto' }}>接力训练</strong>
        <Segmented
          aria-label="训练周"
          options={weeks}
          value={week}
          onChange={(s) => {
            set(s)
            repeat((n) => n + 1)
          }}
        />
      </div>
      <ViolinChart
        data={data}
        selected={index}
        onSelect={start}
        unit=" 秒"
        aria-label="四棒选手的百米训练计时"
        showPoints
        showMean
        height={245}
        scale="area"
        formatValue={(n) => n.toFixed(2) + ' 秒'}
      />
      <div style={{ ...panel, ...grid, gap: 12 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>
            第 {index + 1} 棒 · {runner.label}
          </strong>
          <Button variant="secondary" onClick={() => start(index)}>
            <RotateCcw size={14} />
            回放分段
          </Button>
        </div>
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.split-bar-22{animation:split-run-22 2.25s cubic-bezier(.32,.18,.65,.68);transform-origin:left center}.split-tag-22{animation:split-in-22 .33s var(--yuani-ease-out) backwards}@keyframes split-run-22{from{transform:scaleX(0)}}@keyframes split-in-22{from{opacity:0;transform:translateY(3px)}}}'
          }
        </style>
        <div key={replay} style={{ ...grid, gap: 8 }}>
          <div
            style={{
              position: 'relative',
              height: 12,
              background: 'var(--yuani-border)',
              borderRadius: 8,
              overflow: 'hidden',
            }}
          >
            <div
              className="split-bar-22"
              style={{
                background: 'linear-gradient(90deg,' + runner.color + '77,' + runner.color + ')',
                height: '100%',
                borderRadius: 8,
              }}
            />
            {[1, 2, 3].map((i) => (
              <span
                key={i}
                style={{
                  position: 'absolute',
                  left: i * 25 + '%',
                  insetBlock: 0,
                  borderLeft: '2px solid white',
                }}
              />
            ))}
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4,minmax(0,1fr))',
              textAlign: 'center',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {splits.map((ratio, i) => (
              <div key={ratio} className="split-tag-22" style={{ animationDelay: ratio * 2 + 's' }}>
                <div style={{ ...quiet, fontSize: 12 }}>{(i + 1) * 25} m</div>
                <b>{(best * ratio).toFixed(2)}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
      <span style={quiet}>点选选手，回放当周最快一趟的模拟累计用时（秒）。虚线表示均值。</span>
    </Card>
  )
}
