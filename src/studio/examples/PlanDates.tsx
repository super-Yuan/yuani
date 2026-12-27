import { useId, useState } from 'react'
import { ArrowRight, Moon, TrainFront } from 'lucide-react'
import { Card, DatePicker } from '../../lib/Primitives.tsx'

function offset(value: string, days: number) {
  return new Date(Date.parse(value) + days * 86_400_000).toISOString().slice(0, 10)
}

export default function PlanDates() {
  const id = useId()
  const now = new Date()
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
    .toISOString()
    .slice(0, 10)
  const [start, depart] = useState(() => offset(today, 3))
  const [end, returnOn] = useState(() => offset(today, 5))
  const nights = (Date.parse(end) - Date.parse(start)) / 86_400_000
  function changeStart(date: string) {
    depart(date)
    if (end <= date) returnOn(offset(date, 1))
  }

  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <style>{`
      .rail-ticket {background:var(--yuani-primary-soft); color:var(--yuani-primary);
        display:flex;align-items:center;justify-content:space-between;gap:10px;
        border-radius:var(--yuani-radius-md);padding:16px;font-size:17px}
      .rail-ticket span {display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;flex:1}
      .rail-ticket span::before,.rail-ticket span::after {content:'';border-top:1px dashed currentColor;opacity:.5}
      @media(prefers-reduced-motion:no-preference){
        .rail-count {animation:rail-change var(--yuani-duration-base) var(--yuani-ease-out)}
        @keyframes rail-change {from{opacity:.4;translate:0 4px}}
      }
    `}</style>
      <strong style={{ fontSize: 16 }}>江南短途旅行</strong>
      <div className="rail-ticket">
        <strong>上海</strong>
        <span aria-hidden>
          <TrainFront size={22} />
        </span>
        <strong>杭州</strong>
      </div>
      <div
        style={{
          display: 'grid',
          gap: 16,
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,170px),1fr))',
        }}
      >
        <div className="yuani-field">
          <label htmlFor={id}>出发日期</label>
          <DatePicker
            id={id}
            aria-label="出发日期"
            value={start}
            onChange={changeStart}
            min={today}
            max={offset(today, 365)}
            clearable={false}
          />
        </div>
        <div className="yuani-field">
          <label htmlFor={id + '-end'}>返程日期</label>
          <DatePicker
            id={id + '-end'}
            aria-label="返程日期"
            value={end}
            onChange={returnOn}
            min={offset(start, 1)}
            max={offset(today, 366)}
            clearable={false}
          />
        </div>
      </div>
      <div
        role="status"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          fontSize: 13,
          color: 'var(--yuani-muted)',
        }}
      >
        <span>{start.slice(5)}</span>
        <ArrowRight size={14} aria-hidden />
        <span>{end.slice(5)}</span>
        <strong
          key={nights}
          className="rail-count"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            marginLeft: 'auto',
            color: 'var(--yuani-primary)',
          }}
        >
          <Moon size={15} aria-hidden />
          {nights + 1} 天 {nights} 晚
        </strong>
      </div>
    </Card>
  )
}
