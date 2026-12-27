import { useState } from 'react'
import { BookOpen, ChartNoAxesCombined } from 'lucide-react'
import { Card, Segmented, Switch } from '../../lib/Primitives.tsx'

const reports = [
  {
    name: '周',
    labels: ['一', '二', '三', '四', '五', '六', '日'],
    unit: '分钟',
    values: [26, 40, 35, 56, 31, 75, 48],
    title: '本周',
  },
  {
    name: '月',
    labels: ['第 1 周', '第 2 周', '第 3 周', '第 4 周'],
    unit: '小时',
    values: [4, 6, 9, 5],
    title: '近四周',
  },
  {
    name: '年',
    labels: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月'],
    unit: '小时',
    values: [15, 24, 21, 13, 19, 24],
    title: '今年上半年',
  },
]
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
export default function WeekSegment() {
  const [mode, change] = useState('周')
  const [mean, show] = useState(true)
  const [active, highlight] = useState(5)
  const { title, unit, values, labels } = reports.find((x) => x.name === mode)!
  const sum = values.reduce((a, b) => a + b, 0)
  const high = Math.max(...values)
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <style>{`
    .reading-column{display:grid;align-items:end;position:relative;flex:1;min-width:0;border:none;cursor:pointer;border-radius:8px;padding:0 4px;background:none;color:var(--yuani-muted);font:inherit;font-size:12px}
    .reading-column:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:2px}
    .reading-column span{display:block;justify-self:center;width:min(100%,40px);border-radius:6px 6px 2px 2px;background:var(--yuani-primary-soft);transform-origin:center bottom}
    .reading-column:hover span{background:color-mix(in srgb,var(--yuani-primary) 28%,var(--yuani-primary-soft))}
    .reading-column[aria-pressed=true] span{background:var(--yuani-primary)}
    .reading-column small{position:absolute;top:calc(100% + 6px);width:100%;font-size:12px}
    .reading-column[aria-pressed=true] small{color:var(--yuani-primary);font-weight:650}
    @media(prefers-reduced-motion:no-preference){
     .reading-column span{transition:background .25s,height .45s var(--yuani-ease-out);animation:reading-rise .42s var(--yuani-ease-out) both}
     .reading-average{transition:opacity .22s,bottom .45s var(--yuani-ease-out)}
     @keyframes reading-rise{from{scale:1 .25;opacity:0}}
    }
   `}</style>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong style={{ ...row, fontSize: 16 }}>
          <BookOpen size={18} aria-hidden color="var(--yuani-primary)" />
          阅读统计
        </strong>
        <Segmented
          aria-label="统计周期"
          options={['周', '月', '年']}
          value={mode}
          onChange={(v) => {
            const next = reports.find((x) => x.name === v)!.values
            change(v)
            highlight(next.indexOf(Math.max(...next)))
          }}
        />
      </div>
      <div style={{ ...row, alignItems: 'baseline' }}>
        <strong style={{ fontSize: 26, fontVariantNumeric: 'tabular-nums' }}>{sum}</strong>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          {unit} · {title}
        </span>
      </div>
      <div
        style={{ height: 104, display: 'flex', position: 'relative', marginBottom: 24 }}
        role="group"
        aria-label="选择时段查看阅读量"
      >
        {values.map((v, i) => (
          <button
            className="reading-column"
            key={labels[i]}
            type="button"
            aria-pressed={active === i}
            aria-label={(mode === '周' ? '周' : '') + labels[i] + ' ' + v + ' ' + unit}
            onClick={() => highlight(i)}
          >
            <span style={{ height: (v / high) * 100 + '%', animationDelay: i * 36 + 'ms' }} />
            <small>{labels[i]}</small>
          </button>
        ))}
        <div
          className="reading-average"
          aria-hidden
          style={{
            position: 'absolute',
            width: '100%',
            bottom: (sum / values.length / high) * 100 + '%',
            borderTop: '1px dashed var(--yuani-success-text)',
            opacity: mean ? 1 : 0,
            pointerEvents: 'none',
          }}
        />
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <div style={{ display: 'grid', gap: 4 }}>
          <strong style={row} role="status">
            <ChartNoAxesCombined size={16} color="var(--yuani-primary)" aria-hidden />
            {mode === '周' ? '周' : ''}
            {labels[active]} · {values[active]} {unit}
          </strong>
          {mean && (
            <span style={{ color: 'var(--yuani-success-text)', fontSize: 12 }}>
              平均 {Number((sum / values.length).toFixed(1))} {unit}
            </span>
          )}
        </div>
        <label style={{ ...row, cursor: 'pointer', fontSize: 13 }}>
          <Switch checked={mean} onChange={(e) => show(e.target.checked)} />
          平均线
        </label>
      </div>
    </Card>
  )
}
