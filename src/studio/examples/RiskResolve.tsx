import { useState } from 'react'
import { Card, RiskCheck, Button } from '../../lib/Primitives.tsx'
const items = [
  { title: '批量导出', id: 'r0', level: '高', reason: '接收人中含外部成员' },
  { title: '邀请成员', id: 'r1', level: '中', reason: '邀请链接未设置失效日期' },
  { title: '归档任务', id: 'r2', level: '低', reason: '已设置保留期限' },
  { title: '创建共享空间', id: 'r3', level: '', reason: '尚未完成检查' },
  { title: '外部附件', id: 'r4', level: '高', reason: '缺少访问期限' },
]
export default function RiskResolve() {
  const [id, select] = useState(items[0].id)
  const [checking, ask] = useState(false)
  const [done, save] = useState<string[]>([])
  const current = items.find((it) => it.id === id)!
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <RiskCheck
        items={items.map((it) =>
          done.includes(it.id) ? { ...it, level: '通过', reason: '已人工复核' } : it,
        )}
        activeId={id}
        onSelect={(key) => {
          ask(false)
          select(key)
        }}
      />
      <strong>{current.title}</strong>
      {done.includes(id) ? (
        <Button variant="secondary" onClick={() => save(done.filter((d) => d !== id))}>
          撤销复核
        </Button>
      ) : checking ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Button
            onClick={() => {
              save([...done, id])
              ask(false)
            }}
          >
            确认复核通过
          </Button>
          <Button variant="secondary" onClick={() => ask(false)}>
            取消
          </Button>
        </div>
      ) : (
        <Button onClick={() => ask(true)}>人工复核</Button>
      )}
    </Card>
  )
}
