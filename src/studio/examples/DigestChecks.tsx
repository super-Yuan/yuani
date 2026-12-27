import { useState } from 'react'
import { Newspaper, Check, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const options = [
  { value: '系统公告', description: '包含场馆临时闭馆通知，固定接收', disabled: true },
  { value: '每周书摘', description: '周一早晨读一页新书' },
  { value: '演出资讯', description: '周末剧场与音乐会安排' },
  { value: '展览日历', description: '新展入场及讲解时间' },
]
const initial = ['系统公告', '每周书摘']

export default function DigestChecks() {
  const [saved, save] = useState<string[]>()
  return (
    <Card>
      <form
        style={stack}
        onSubmit={(e) => {
          e.preventDefault()
          save(new FormData(e.currentTarget).getAll('topics').map(String))
        }}
        onReset={() => save(undefined)}
      >
        <div style={row}>
          <Newspaper size={18} color="var(--yuani-primary)" aria-hidden />
          <strong style={{ marginRight: 'auto', fontSize: 16 }}>订阅偏好</strong>
          <Badge>文化周报</Badge>
        </div>
        <Checkbox
          mode="group"
          aria-label="订阅栏目"
          name="topics"
          direction="vertical"
          options={options}
          defaultValue={initial}
          onChange={() => save(undefined)}
        />
        <Typography role="status" tone={saved ? 'success' : 'muted'} variant="caption">
          {saved ? '本页已保存 ' + saved.join('、') : '本页演示保存偏好，不会发送邮件。'}
        </Typography>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <Button type="reset" variant="secondary" style={{ paddingInline: 9 }}>
            <RotateCcw aria-hidden size={14} />
            恢复默认
          </Button>
          <Button type="submit" disabled={!!saved} style={{ paddingInline: 9 }}>
            <Check aria-hidden size={14} />
            保存偏好
          </Button>
        </div>
      </form>
    </Card>
  )
}
