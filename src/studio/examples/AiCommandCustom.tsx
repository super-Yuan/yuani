import { useState } from 'react'
import { Card, Badge, AiCommand, Button } from '../../lib/Primitives.tsx'

export default function AiCommandCustom() {
  const [query, write] = useState('')
  const [history, save] = useState<string[]>([])
  function send(task: string) {
    save((prev) => [task, ...prev])
    write('')
  }
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>文稿工作台</strong>
        <Badge tone="primary">{history.length} 条任务</Badge>
      </div>
      <AiCommand
        context="产品更新日志"
        placeholder="搜索或输入新指令"
        value={query}
        onChange={write}
        items={[
          { id: '提炼更新点', label: '提炼更新点', icon: 'sparkles' },
          { id: '转成公告', label: '转成公告', icon: 'write' },
        ]}
        onExecute={(id) => send(id)}
        onSubmit={(task) => send(task)}
      />
      {history.length ? (
        <div style={{ display: 'grid', gap: 8 }}>
          {history.map((task, i) => (
            <span key={i}>
              {history.length - i} · {task}
            </span>
          ))}
          <Button variant="secondary" onClick={() => save([])}>
            清空任务
          </Button>
        </div>
      ) : (
        <span>输入「翻译成英文」，发送后加入本地任务队列。</span>
      )}
    </Card>
  )
}
