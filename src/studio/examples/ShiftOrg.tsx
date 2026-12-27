import { useState } from 'react'
import { ContactRound, Sunrise, Moon, Radio } from 'lucide-react'
import { Card, Tree, Button, Segmented, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const shifts: Record<string, string[]> = {
  早班: ['周旭', '林易', '方宁', '陈露'],
  晚班: ['白杨', '伍婧', '顾川', '江夏'],
}
const jobs = ['值班经理', '前台接待', '票务支持', '设备巡检']
export default function ShiftOrg() {
  const [shift, switchTo] = useState('早班')
  const [selected, pick] = useState('周旭')
  const [duty, assign] = useState<Record<string, string>>({ 早班: '周旭', 晚班: '白杨' })
  const people = shifts[shift]
  const responsible = duty[shift]
  const items = [
    {
      value: people[0],
      label: people[0],
      icon: shift === '早班' ? <Sunrise size={18} /> : <Moon size={18} />,
      children: people.slice(1).map((name) => ({ value: name, label: name })),
    },
  ]
  return (
    <Card style={stack}>
      <div style={row}>
        <ContactRound aria-hidden size={20} color="var(--yuani-primary)" />
        <strong style={heading}>剧场值班调度</strong>
        <Segmented
          aria-label="班次"
          options={Object.keys(shifts)}
          value={shift}
          onChange={(next) => {
            switchTo(next)
            pick(duty[next])
          }}
        />
      </div>
      <Tree
        key={shift}
        mode="organization"
        aria-label={shift + '人员'}
        items={items}
        value={selected}
        onChange={pick}
        description={(node) => jobs[people.indexOf(node.value)]}
      />
      <div style={row}>
        <Badge tone="success" role="status">
          <Radio size={14} aria-hidden /> {shift}联络人 · {responsible}
        </Badge>
        <Button
          style={{ marginInlineStart: 'auto' }}
          disabled={selected === responsible}
          onClick={() => assign({ ...duty, [shift]: selected })}
        >
          {selected === responsible ? '当前联络人' : '指派' + selected}
        </Button>
      </div>
    </Card>
  )
}
