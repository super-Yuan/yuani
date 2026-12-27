import { useState } from 'react'
import { ArrowRightLeft, Database } from 'lucide-react'
import { AgentCursor, Badge, Button, Card } from '../../lib/Primitives.tsx'

const orders = [
  { team: '设计组', hours: 14 },
  { team: '研发组', hours: 23 },
  { team: '设计组', hours: 18 },
  { team: '研发组', hours: 36 },
  { team: '研发组', hours: 9 },
]
export default function CursorLink() {
  const [team, select] = useState('设计组')
  const [speed, changeSpeed] = useState(1)
  const [stage, setStage] = useState<'ready' | 'bind' | 'link' | 'done'>('ready')
  const [run, replay] = useState(0)
  const rows = orders.filter((row) => row.team === team)
  const hours = rows.reduce((total, row) => total + row.hours, 0)
  function start(name: string) {
    select(name)
    replay(run + 1)
    setStage('bind')
  }
  const panel = { display: 'grid', gap: 8, borderRadius: 10, padding: 14, background: 'var(--yuani-canvas)' }
  return (
    <Card style={{ display: 'grid', gap: 14, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>工时汇总</strong>
        {['设计组', '研发组'].map((name) => (
          <Button
            key={name}
            variant={name === team ? 'primary' : 'secondary'}
            aria-pressed={name === team}
            onClick={() => start(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <AgentCursor
        aria-label="工单数据联动"
        replayKey={run}
        speed={speed}
        duration={2000}
        step={
          stage === 'bind'
            ? { stage, label: '所属团队', source: 'field', target: 'filter' }
            : stage === 'link'
              ? { stage, label: '工时合计', source: 'filter', target: 'summary' }
              : null
        }
        onFinish={({ stage }) => setStage(stage === 'bind' ? 'link' : 'done')}
        style={{ display: 'grid', gap: 30, padding: 6 }}
      >
        <Badge data-cursor-anchor="field" tone="primary" style={{ justifySelf: 'start', gap: 6, padding: 8 }}>
          <Database size={14} aria-hidden /> 所属团队 · {team}
        </Badge>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,124px),1fr))',
            gap: 36,
          }}
        >
          <div style={panel} data-cursor-anchor="filter">
            <span style={{ color: 'var(--yuani-muted)' }}>命中记录</span>
            <strong style={{ fontSize: 20 }}>
              {stage === 'link' || stage === 'done' ? rows.length + ' 条' : '—'}
            </strong>
          </div>
          <div style={panel} data-cursor-anchor="summary">
            <span style={{ color: 'var(--yuani-muted)' }}>工时合计</span>
            <strong style={{ fontSize: 20, color: 'var(--yuani-primary)' }}>
              {stage === 'done' ? hours + ' h' : '—'}
            </strong>
          </div>
        </div>
      </AgentCursor>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button icon={<ArrowRightLeft size={16} aria-hidden />} onClick={() => start(team)}>
          {stage === 'ready' ? '绑定并联动' : '重新演示'}
        </Button>
        <Button
          variant="secondary"
          aria-pressed={speed === 2}
          onClick={() => changeSpeed(speed === 1 ? 2 : 1)}
        >
          2 倍速
        </Button>
        <span role="status" style={{ color: 'var(--yuani-muted)' }}>
          {stage === 'bind'
            ? '正在绑定字段'
            : stage === 'link'
              ? '正在连接统计卡'
              : stage === 'done'
                ? rows.map((row) => row.hours).join(' + ') + ' = ' + hours + ' h'
                : ''}
        </span>
      </div>
    </Card>
  )
}
