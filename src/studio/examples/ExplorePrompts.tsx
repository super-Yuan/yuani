import { useState } from 'react'
import { Card, Prompts, Segmented, Statistic } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  gap: 'var(--yuani-space-4)',
}
const row = { display: 'flex', gap: 'var(--yuani-space-2)', alignItems: 'center', flexWrap: 'wrap' } as const
const panel = {
  padding: 'var(--yuani-space-3)',
  borderRadius: 'var(--yuani-radius-md)',
  background: 'var(--yuani-canvas)',
  lineHeight: 1.75,
  overflowWrap: 'anywhere',
} as const
const questions = [
  { id: 'all', label: '共接待了多少人？', description: '合计全天到访人数', icon: 'chart' as const },
  { id: 'peak', label: '哪个时段最忙？', description: '查看高峰时段与客流量', icon: 'search' as const },
  { id: 'avg', label: '平均客流是多少？', description: '按四个时段计算均值', icon: 'sparkles' as const },
  {
    id: 'area',
    label: '比较各展区客流',
    description: '未导入展区数据',
    disabled: true,
    icon: 'chart' as const,
  },
]
export default function ExplorePrompts() {
  const [day, choose] = useState('周六')
  const [question, ask] = useState('peak')
  const times = ['09–11 时', '11–13 时', '13–15 时', '15–17 时']
  const values = day === '周六' ? [145, 108, 219, 136] : [204, 114, 153, 97]
  const total = values.reduce((sum, value) => sum + value, 0)
  const peak = Math.max(...values)
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>美术馆 · 到访分析</strong>
        <Segmented options={['周六', '周日']} value={day} onChange={choose} />
      </div>
      <Prompts mode="cards" items={questions} selectedId={question} onSelect={ask} />
      <div style={panel} aria-live="polite">
        <Statistic
          title={
            question === 'peak'
              ? '客流最高 · ' + times[values.indexOf(peak)]
              : question === 'avg'
                ? '时段均值'
                : '全天到访'
          }
          value={question === 'peak' ? peak : question === 'avg' ? total / values.length : total}
          suffix="人"
        />
        <div style={{ ...row, marginTop: 10 }}>
          {times.map((time, i) => (
            <div
              key={time}
              style={{
                flex: '1 0 68px',
                display: 'grid',
                color:
                  question === 'peak' && values[i] === peak ? 'var(--yuani-primary)' : 'var(--yuani-muted)',
              }}
            >
              <small>{time}</small>
              <b>{values[i]}</b>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
