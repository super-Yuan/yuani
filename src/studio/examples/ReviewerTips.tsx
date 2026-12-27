import { useState } from 'react'
import { Check, Users } from 'lucide-react'
import { Badge, Button, Card, Tooltip } from '../../lib/Primitives.tsx'

const people = [
  ['林沐', '交互设计', '在线', 'primary'],
  ['夏妍', '视觉设计', '会议中', 'success'],
  ['许舟', '产品策划', '在线', 'warning'],
  ['陈嘉', '研发', '休假中', 'info'],
] as const

export default function ReviewerTips() {
  const [names, choose] = useState<string[]>(['夏妍'])
  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Users size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>选择评审人</strong>
        <Badge tone="primary">{names.length} / 4</Badge>
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {people.map(([name, job, status, tone]) => {
          const active = names.includes(name)
          return (
            <Tooltip
              key={name}
              content={
                <>
                  <strong>
                    {name} · {job}
                  </strong>
                  <br />
                  {status} · 点击{active ? '取消选择' : '加入评审'}
                </>
              }
            >
              <Button
                variant="secondary"
                aria-label={name}
                aria-pressed={active}
                style={{
                  position: 'relative',
                  width: 42,
                  height: 42,
                  padding: 0,
                  borderRadius: '50%',
                  background: 'var(--yuani-' + tone + '-soft)',
                  color: 'var(--yuani-' + tone + '-text)',
                  borderColor: active ? 'var(--yuani-primary)' : 'transparent',
                  boxShadow: active ? '0 0 0 3px var(--yuani-primary-soft)' : 'none',
                }}
                onClick={() => choose(active ? names.filter((n) => n !== name) : [...names, name])}
              >
                {name[0]}
                {active && (
                  <Check
                    size={14}
                    aria-hidden
                    style={{
                      position: 'absolute',
                      right: -2,
                      bottom: -2,
                      borderRadius: '50%',
                      padding: 2,
                      background: 'var(--yuani-primary)',
                      color: 'white',
                      boxSizing: 'border-box',
                    }}
                  />
                )}
              </Button>
            </Tooltip>
          )
        })}
      </div>
      <div
        style={{ padding: 14, background: 'var(--yuani-canvas)', borderRadius: 10, fontSize: 13 }}
        role="status"
      >
        {names.length ? '已选　' + names.join('、') : '点击头像选择评审人'}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <span style={{ fontSize: 12, color: 'var(--yuani-muted)', marginRight: 'auto' }}>
          悬停或聚焦头像查看状态
        </span>
        <Button variant="secondary" disabled={!names.length} onClick={() => choose([])}>
          清空
        </Button>
      </div>
    </Card>
  )
}
