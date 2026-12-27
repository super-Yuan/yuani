import { useId, useState } from 'react'
import { AlertOctagon, ArrowDown, ArrowUp, Clock3, Minus } from 'lucide-react'
import { Badge, Card, Select } from '../../lib/Primitives.tsx'

const levels = [
  { name: '紧急', icon: AlertOctagon, tone: 'danger', time: '15 分钟', action: '立即通知值班工程师' },
  { name: '高', icon: ArrowUp, tone: 'warning', time: '2 小时', action: '优先排入今日修复队列' },
  { name: '普通', icon: Minus, tone: 'primary', time: '1 个工作日', action: '交给项目组评估排期' },
  { name: '低', icon: ArrowDown, tone: 'success', time: '3 个工作日', action: '留待下一轮需求评审' },
]

function priorityIcon(value: string) {
  const { icon: Icon, tone } = levels[Number(value)]
  return <Icon size={16} aria-hidden style={{ color: 'var(--yuani-' + tone + ')' }} />
}

export default function IssuePriority() {
  const id = useId()
  const [index, setIndex] = useState(1)
  const level = levels[index]

  return (
    <Card style={{ width: '100%', display: 'grid', gap: 20 }}>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .issue-response { transition: background-color var(--yuani-duration-base), color var(--yuani-duration-base) }
          .issue-response > div { animation: issue-time var(--yuani-duration-base) var(--yuani-ease-out) }
          @keyframes issue-time { from { opacity: .35; translate: 0 4px } }
        }
      `}</style>
      <div style={{ display: 'grid', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>UX-128</span>
          <Badge tone="info">待处理</Badge>
        </div>
        <strong style={{ fontSize: 16 }}>移动端导出的 PDF 显示空白页</strong>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>任务优先级</label>
        <Select
          id={id}
          aria-label="任务优先级"
          optionIcon={priorityIcon}
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
        >
          {levels.map(({ name }, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </Select>
      </div>
      <div
        role="status"
        className="issue-response"
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          borderRadius: 'var(--yuani-radius-md)',
          padding: 16,
          backgroundColor: 'var(--yuani-' + level.tone + '-soft)',
          color: 'var(--yuani-' + level.tone + '-text, var(--yuani-primary))',
        }}
      >
        <Clock3 size={20} aria-hidden style={{ flex: 'none' }} />
        <div key={index} style={{ display: 'grid', gap: 4 }}>
          <strong>{level.time}内响应</strong>
          <span style={{ color: 'var(--yuani-text)', fontSize: 13 }}>{level.action}</span>
        </div>
      </div>
    </Card>
  )
}
