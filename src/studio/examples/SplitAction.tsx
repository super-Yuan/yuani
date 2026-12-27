import { useEffect, useState } from 'react'
import { FileText, Send, UserRound, Users } from 'lucide-react'
import { Badge, Button, Card } from '../../lib/Primitives.tsx'

const audiences = [
  { value: '编辑', label: '责任编辑 · 1 人', icon: <UserRound size={16} /> },
  { value: '评审组', label: '评审组 · 3 人', icon: <Users size={16} /> },
  { value: '全组', label: '项目全组 · 8 人', icon: <Users size={16} /> },
]

export default function SplitAction() {
  const [target, choose] = useState('评审组')
  const [pending, send] = useState(false)
  const [last, report] = useState('')
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => {
      send(false)
      report(target)
    }, 900)
    return () => clearTimeout(timer)
  }, [pending, target])

  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <FileText size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>城市漫游 · 印前校样</strong>
        <Badge tone="primary">第 3 版</Badge>
      </div>
      <div role="status" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
        {pending ? '正在发送校样…' : last ? '已发给' + last : '用右侧箭头选择收件人，再点击左侧发送。'}
      </div>
      <Button
        mode="split"
        menuLabel="选择收件人"
        items={audiences}
        activeValue={target}
        onSelect={choose}
        loading={pending}
        icon={<Send aria-hidden size={16} />}
        onClick={() => send(true)}
      >
        {pending ? '发送中' : '发给' + target}
      </Button>
    </Card>
  )
}
