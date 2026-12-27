import { useState } from 'react'
import { Music2, RotateCcw } from 'lucide-react'
import { Card, Segmented, CalendarHeatmap, NumberInput, Button } from '../../lib/Primitives.tsx'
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

const months = ['1 月', '2 月', '3 月']
const notes = ['小步舞曲', '夜曲', '练习曲']
const records = months.map((_, m) =>
  Array.from({ length: m === 1 ? 29 : 31 }, (_, i) => ({
    date: '2024-0' + (m + 1) + '-' + String(i + 1).padStart(2, '0'),
    value: 5 * ((i * 17 + 3 * i * i + 8 + m * 7) % 19),
    piece: notes[(i + m) % 3],
  })),
)
export default function PianoCalendar() {
  const [month, choose] = useState(months[1]),
    [index, pick] = useState(10)
  const [entries, update] = useState(records)
  const m = months.indexOf(month),
    data = entries[m],
    current = data[index]
  const changed = current.value !== records[m][index].value || current.piece !== records[m][index].piece
  function save(edit: Partial<typeof current>) {
    update(
      entries.map((days, k) =>
        k === m ? days.map((item, i) => (i === index ? { ...item, ...edit } : item)) : days,
      ),
    )
  }
  return (
    <Card style={grid}>
      <div style={row}>
        <Music2 size={20} color="#6652a7" />
        <strong style={{ marginRight: 'auto' }}>琴房日历</strong>
        <Segmented
          aria-label="练琴月份"
          options={months}
          value={month}
          onChange={(v) => {
            choose(v)
            pick(Math.min(index, records[months.indexOf(v)].length - 1))
          }}
        />
      </div>
      <CalendarHeatmap
        aria-label="钢琴练习分钟数"
        height={302}
        selected={index}
        onSelect={pick}
        month={current.date.slice(0, 7)}
        data={data}
        unit=" 分钟"
        min={0}
        max={120}
        colors={['#f3f1fd', '#b0b9f8', '#8677d2', '#462d83']}
      />
      <div style={{ ...panel, ...grid, gap: 13 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>
            {m + 1} 月 {index + 1} 日
          </strong>
          <div style={{ maxWidth: '100%', width: 156 }}>
            <NumberInput
              key={current.date}
              aria-label="练琴时长"
              min={0}
              max={120}
              step={5}
              suffix="分钟"
              value={current.value}
              onChange={(v) => {
                if (v !== null) save({ value: v })
              }}
            />
          </div>
        </div>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <style>
            {
              '@media(prefers-reduced-motion:no-preference){.piano-keys-22 rect{transition:fill .28s,transform .4s var(--yuani-ease-out)}}'
            }
          </style>
          <svg aria-hidden viewBox="0 0 134 36" width="128" height="36" className="piano-keys-22">
            {Array.from({ length: 14 }, (_, i) => {
              const down =
                current.value > 0 && [0, 2, 4].includes((i + notes.indexOf(current.piece) + index) % 7)
              return (
                <rect
                  key={i}
                  x={i * 9.5 + 1}
                  y={1}
                  width={9}
                  height={32}
                  rx={1.7}
                  stroke="#a8add3"
                  strokeWidth=".65"
                  fill={down ? '#9074dc' : 'white'}
                  style={{ transform: down ? 'translateY(2px)' : 'none' }}
                />
              )
            })}
            {[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((i) => (
              <rect key={i} fill="#2c294d" x={i * 9.5 + 7.5} y={1} rx={1.5} width={5.5} height={20} />
            ))}
          </svg>
          <Segmented
            aria-label="当天曲目"
            options={notes}
            value={current.piece}
            onChange={(piece) => save({ piece })}
          />
        </div>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={quiet} aria-live="polite">
          本月共练习 {data.reduce((s, d) => s + d.value, 0)} 分钟
        </span>
        <Button variant="secondary" disabled={!changed} onClick={() => save(records[m][index])}>
          <RotateCcw size={14} />
          还原当天
        </Button>
      </div>
    </Card>
  )
}
