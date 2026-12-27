import { useState } from 'react'
import { Backpack } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Progress } from '../../lib/Primitives.tsx'

const list = ['水壶', '防雨外套', '手电筒', '充电宝', '路线图']

export default function PackingCircleProgress() {
  const [packed, change] = useState(list.slice(0, 2))
  const complete = packed.length === list.length
  const row = { display: 'flex', alignItems: 'center', gap: 8 } as const
  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <div style={row}>
        <Backpack size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>徒步行装</strong>
        <Badge tone={complete ? 'success' : 'primary'} role="status">
          {complete ? '准备就绪' : '还差 ' + (list.length - packed.length) + ' 件'}
        </Badge>
      </div>
      <div style={{ ...row, gap: 20, justifyContent: 'space-evenly', flexWrap: 'wrap' }}>
        <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
          <Progress
            mode="circle"
            aria-label="打包进度"
            value={packed.length}
            max={list.length}
            tone={complete ? 'success' : 'primary'}
          />
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
            {packed.length} / {list.length} 件
          </span>
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          {list.map((item) => {
            const checked = packed.includes(item)
            return (
              <label key={item} style={{ ...row, cursor: 'pointer' }}>
                <Checkbox
                  checked={checked}
                  onChange={() => change(checked ? packed.filter((x) => x !== item) : [...packed, item])}
                />
                <span style={{ textDecoration: checked ? 'line-through' : undefined }}>{item}</span>
              </label>
            )
          })}
        </div>
      </div>
      <Button variant={complete ? 'secondary' : 'primary'} onClick={() => change(complete ? [] : list)}>
        {complete ? '清空清单' : '全部装好'}
      </Button>
    </Card>
  )
}
