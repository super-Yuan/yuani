import { useState } from 'react'
import { Clock3, Moon, Sun } from 'lucide-react'
import { Button, Card, PieChart, Segmented } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const labels = ['睡眠', '工作', '通勤', '运动', '休闲', '用餐']
const colors = ['#5664bd', '#358fde', '#51b9d7', '#1e9c85', '#e6a634', '#de7888']
const hours = [
  [7.5, 8, 1.5, 1, 4, 2],
  [9, 1, 0, 3, 8, 3],
]
export default function DayPie() {
  const [day, pick] = useState('工作日')
  const [index, select] = useState(4)
  const active = day === '工作日' ? 0 : 1
  const data = hours[active].map((value, i) => ({ label: labels[i], value, color: colors[i] }))
  const change = data[index].value - hours[1 - active][index]
  return (
    <Card style={grid}>
      <div style={row}>
        <Clock3 size={19} color="#5862a5" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>我的 24 小时</strong>
        <Segmented
          options={[
            { value: '工作日', label: '工作日', icon: <Sun size={14} /> },
            { value: '休息日', label: '休息日', icon: <Moon size={14} /> },
          ]}
          aria-label="选择日期类型"
          value={day}
          onChange={(d) => {
            pick(d)
            if (index === 2 && d === '休息日') select(4)
          }}
        />
      </div>
      <PieChart
        aria-label="时间分配"
        data={data}
        unit=" h"
        selected={index}
        onSelect={select}
        innerRadius={0}
        legend={false}
      />
      <div
        role="group"
        aria-label="时间分类"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,max(100px,30%)),1fr))',
          gap: 8,
        }}
      >
        {data.map((d, i) => (
          <Button
            variant="secondary"
            key={d.label}
            disabled={!d.value}
            aria-pressed={i === index}
            onClick={() => select(i)}
            style={{
              ...row,
              gap: 5,
              background: i === index ? d.color + '15' : 'var(--yuani-surface)',
              border: '1px solid ' + (i === index ? d.color : 'var(--yuani-border)'),
              color: d.value ? 'var(--yuani-text)' : 'var(--yuani-muted)',
              borderRadius: 9,
              padding: '9px 7px',
              fontSize: 13,
            }}
          >
            <span style={{ width: 10, height: 10, background: d.color, borderRadius: 3 }} />
            {d.label}
            <strong style={{ marginLeft: 'auto' }}>{d.value} h</strong>
          </Button>
        ))}
      </div>
      <div style={{ ...row, padding: 14, background: 'var(--yuani-canvas)', borderRadius: 10 }}>
        <div role="status" style={{ ...grid, gap: 4, flex: '1 1 144px' }}>
          <strong>
            {day} · {labels[index]} {data[index].value} 小时
          </strong>
          <span style={muted}>
            比{active ? '工作日' : '休息日'}
            {change > 0 ? '多' : '少'} {Math.abs(change)} 小时
          </span>
        </div>
        <svg width={111} viewBox="0 0 120 36" aria-hidden>
          {hours.map((values, i) => (
            <rect
              className="time-share-meter"
              key={i}
              x="0"
              y={5 + i * 16}
              width={values[index] * 12}
              height="10"
              rx="5"
              opacity={active === i ? 1 : 0.35}
              fill={colors[index]}
            />
          ))}
        </svg>
        <style>{`@media(prefers-reduced-motion:no-preference){.time-share-meter{transition:width .46s var(--yuani-ease-out),opacity .22s,fill .33s}}`}</style>
      </div>
    </Card>
  )
}
