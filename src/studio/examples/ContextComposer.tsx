import { useState } from 'react'
import { Card, ContextPicker, Sender, Button } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 530,
  margin: 'auto',
  minWidth: 0,
  gap: 'var(--yuani-space-4)',
  overflowWrap: 'anywhere',
} as const
const panel = {
  display: 'grid',
  gap: 'var(--yuani-space-2)',
  fontSize: 'var(--yuani-text-sm)',
  background: 'var(--yuani-canvas)',
  padding: 'var(--yuani-space-3)',
  lineHeight: 1.75,
  borderRadius: 'var(--yuani-radius-md)',
} as const

const items = [
  { id: 'review', title: '设计评审记录', description: '首页需要补充移动端空状态。' },
  { id: 'plan', title: '前端排期', description: '周四完成交互联调，周五提交测试。' },
  { id: 'risk', title: '风险清单', description: '测试设备仍需补充一台平板。' },
]
export default function ContextComposer() {
  const [ids, set] = useState([items[0].id, items[1].id])
  const [text, write] = useState('把会议结论整理成一份交付清单。')
  const [snapshot, save] = useState<{ prompt: string; ids: string[] }>()
  return (
    <Card style={frame}>
      <strong>项目助手 · 组装请求</strong>
      <ContextPicker items={items} selectedIds={ids} onChange={set} searchable={false} />
      <Sender
        value={text}
        onValueChange={write}
        sendLabel="预览请求"
        caption="仅在本地组装，可不附带资料"
        onSend={(prompt) => {
          save({ prompt, ids })
          set([])
        }}
      />
      {snapshot && (
        <div role="status" style={panel}>
          <strong>上次请求 · {snapshot.ids.length} 份资料</strong>
          <span>{snapshot.prompt}</span>
          {items
            .filter((item) => snapshot.ids.includes(item.id))
            .map((item) => (
              <span key={item.id}>
                {item.title} · {item.description}
              </span>
            ))}
          <Button
            variant="secondary"
            onClick={() => {
              set(snapshot.ids)
              write(snapshot.prompt)
              save(undefined)
            }}
          >
            恢复到输入框
          </Button>
        </div>
      )}
    </Card>
  )
}
