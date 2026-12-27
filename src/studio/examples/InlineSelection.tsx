import { useState } from 'react'
import { Card, Badge, InlineAssistant, Button } from '../../lib/Primitives.tsx'

export default function InlineSelection() {
  const [notes, save] = useState<string[]>([])
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>摘录访谈</strong>
        <Badge tone="primary">{notes.length} 条摘录</Badge>
      </div>
      <InlineAssistant
        readOnly
        context="访谈原文"
        defaultValue="每天早上先看昨天的销售，再按区域核对异常订单。希望能直接跳到待处理列表。"
        actions={[
          { id: 'fact', label: '记为事实', icon: 'search' },
          { id: 'need', label: '记为需求', icon: 'write' },
        ]}
        onAction={(id, text) =>
          save((prev) => Array.from(new Set([...prev, (id === 'fact' ? '事实 · ' : '需求 · ') + text])))
        }
      />
      {notes.length ? (
        notes.map((item) => (
          <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ flex: 1 }}>{item}</span>
            <Button variant="secondary" onClick={() => save((prev) => prev.filter((row) => row !== item))}>
              移除
            </Button>
          </div>
        ))
      ) : (
        <span>在原文中选取片段，添加到下方笔记。</span>
      )}
    </Card>
  )
}
