import { useState } from 'react'
import { Card, List, Checkbox, Progress, Button } from '../../lib/Primitives.tsx'
const stack = {
  display: 'grid',
  gap: 16,
  gridTemplateColumns: 'minmax(0,1fr)',
  maxWidth: 450,
  width: '100%',
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
} as const

const gear = [
  { name: '头灯', bag: '随身包', amount: '1 盏' },
  { name: '水壶', bag: '随身包', amount: '2 瓶' },
  { name: '急救包', bag: '随身包', amount: '1 份' },
  { name: '双人帐篷', bag: '登山包', amount: '1 顶' },
  { name: '睡袋', bag: '登山包', amount: '2 套' },
  { name: '防潮垫', bag: '登山包', amount: '2 张' },
]
const bags = ['随身包', '登山包']
export default function PackingGroups() {
  const [packed, setPacked] = useState(['水壶', '头灯'])
  const [groups, expand] = useState(bags)
  const complete = packed.length === gear.length
  return (
    <Card style={stack}>
      <div style={row}>
        <strong style={{ marginInlineEnd: 'auto' }}>周末露营 · 行前核对</strong>
        <small role="status">
          {complete ? '已备齐' : '已装 ' + packed.length + ' / ' + gear.length + ' 项'}
        </small>
      </div>
      <Progress
        aria-label="打包进度"
        value={packed.length}
        max={gear.length}
        tone={complete ? 'success' : 'primary'}
      />
      <List
        mode="grouped"
        aria-label="装备清单"
        items={gear}
        rowKey={(item) => item.name}
        groupBy={(item) => item.bag}
        expandedGroups={groups}
        onExpandedChange={expand}
        renderItem={(item) => {
          const checked = packed.includes(item.name)
          return (
            <label style={{ ...row, cursor: 'pointer' }}>
              <Checkbox
                checked={checked}
                onChange={() =>
                  setPacked(checked ? packed.filter((v) => v !== item.name) : [...packed, item.name])
                }
              />
              <span
                style={{
                  marginInlineEnd: 'auto',
                  textDecoration: checked ? 'line-through' : 'none',
                  color: checked ? 'var(--yuani-muted)' : 'inherit',
                }}
              >
                {item.name}
              </span>
              <small style={{ color: 'var(--yuani-muted)' }}>{item.amount}</small>
            </label>
          )
        }}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button variant="secondary" onClick={() => expand(groups.length === bags.length ? [] : bags)}>
          {groups.length === bags.length ? '收起全部' : '展开全部'}
        </Button>
        <Button variant="secondary" disabled={!packed.length} onClick={() => setPacked([])}>
          清空勾选
        </Button>
      </div>
    </Card>
  )
}
