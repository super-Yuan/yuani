import { useId, useState } from 'react'
import { ChartNoAxesColumn, MousePointer2 } from 'lucide-react'
import { Badge, Card, Tooltip } from '../../lib/Primitives.tsx'

const week = [84, 126, 95, 163, 142, 73, 109]

export default function MetricTips() {
  const [day, select] = useState(3)
  const id = useId()
  const name = (index: number) => '周' + '一二三四五六日'[index]
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
    .visits-bar{display:flex;gap:9px;align-items:center;flex-direction:column;justify-content:end;width:100%;padding:0 1px;border:0;background:none;font:inherit;font-size:12px;color:var(--yuani-muted);cursor:pointer;border-radius:6px}
    .visits-bar span{width:min(26px,80%);background:color-mix(in srgb,var(--yuani-primary) 21%,var(--yuani-surface));border-radius:6px 6px 2px 2px;transform-origin:bottom}
    .visits-bar:is(:hover,:focus-visible) span{background:color-mix(in srgb,var(--yuani-primary) 52%,var(--yuani-surface));transform:scaleY(1.04)}
    .visits-bar[aria-pressed=true] span{background:var(--yuani-primary)}
    .visits-bar[aria-pressed=true]{font-weight:650;color:var(--yuani-primary)}
    .visits-bar:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:1px}
    @media(prefers-reduced-motion:no-preference){
      .visits-bar span{transition:background-color .22s,transform .3s var(--yuani-ease-out);animation:visits-bars .38s var(--yuani-ease-out)}
      @keyframes visits-bars{from{transform:scaleY(.44);opacity:.25}}
    }
  `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <ChartNoAxesColumn aria-hidden size={19} color="var(--yuani-primary)" />
        <strong id={id} style={{ fontSize: 16, marginRight: 'auto' }}>
          文档阅读量
        </strong>
        <Badge tone="primary">本周</Badge>
      </div>
      <div aria-live="polite" style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
        <span>
          <strong style={{ fontSize: 25 }}>{week[day]}</strong> 次
        </span>
        <span style={{ color: 'var(--yuani-muted)' }}>
          {name(day)} · 占本周 {Math.round((week[day] / week.reduce((a, b) => a + b)) * 100)}%
        </span>
      </div>
      <div
        role="group"
        aria-labelledby={id}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7,minmax(0,1fr))',
          gap: 3,
          alignItems: 'end',
          minHeight: 152,
        }}
      >
        {week.map((n, i) => (
          <Tooltip key={i} delay={80} content={name(i) + ' · ' + n + ' 次阅读'}>
            <button
              className="visits-bar"
              type="button"
              aria-label={name(i)}
              aria-pressed={i === day}
              onClick={() => select(i)}
            >
              <span style={{ height: Math.round((108 * n) / 163) }} />
              {name(i)}
            </button>
          </Tooltip>
        ))}
      </div>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--yuani-muted)', fontSize: 12 }}
      >
        <MousePointer2 size={14} aria-hidden />
        悬停查看数据，点击选中日期
      </div>
    </Card>
  )
}
