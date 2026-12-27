import { useState } from 'react'
import { CircleHelp, Clock3, MousePointerClick, Search } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Input } from '../../lib/Primitives.tsx'

const panel = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 18,
  maxWidth: 540,
  width: '100%',
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 10,
} as const
const options = [
  {
    value: '信息查找',
    description: '内容组织与搜索',
    icon: <Search size={18} />,
  },
  {
    value: '响应速度',
    description: '加载与操作延迟',
    icon: <Clock3 size={18} />,
  },
  {
    value: '界面操作',
    description: '交互与页面布局',
    icon: <MousePointerClick size={18} />,
  },
  {
    value: '使用帮助',
    description: '引导与客服支持',
    icon: <CircleHelp size={18} />,
  },
]
export default function FeedbackTopicCards() {
  const [topics, select] = useState(['信息查找'])
  const [note, edit] = useState('')
  return (
    <Card style={panel}>
      <div style={row}>
        <strong style={{ fontSize: 16 }}>最希望改进哪些方面？</strong>
        <Badge tone="primary" role="status">
          已选 {topics.length} / 2
        </Badge>
      </div>
      <Checkbox
        mode="card"
        aria-label="反馈主题，最多两项"
        columns={2}
        maxCount={2}
        options={options}
        value={topics}
        onChange={select}
      />
      <Input
        mode="textarea"
        aria-label="改进建议"
        placeholder={topics.length ? '说说' + topics.join('、') + '遇到的问题' : '请先选择一个主题'}
        rows={2}
        showCount
        autoSize
        maxLength={120}
        disabled={!topics.length}
        value={note}
        onChange={edit}
      />
      <div style={row}>
        <small role="status" style={{ color: 'var(--yuani-muted)' }}>
          {topics.length === 2 ? '已达上限，取消一项即可更换' : '最多选择两个改进方向'}
        </small>
        <Button
          variant="secondary"
          disabled={!topics.length && !note}
          onClick={() => {
            select([])
            edit('')
          }}
        >
          清空反馈
        </Button>
      </div>
    </Card>
  )
}
