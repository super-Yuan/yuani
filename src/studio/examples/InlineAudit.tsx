import { useState } from 'react'
import { Card, Badge, InlineAssistant, Button } from '../../lib/Primitives.tsx'

export default function InlineAudit() {
  const [body, edit] = useState('测试账号 demo@example.com，请于本周五前确认。')
  const [status, notify] = useState('替换前请核对建议内容。')
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>对外发布检查</strong>
        <Badge tone="primary">本地模拟</Badge>
      </div>
      <InlineAssistant
        context="公开通知"
        value={body}
        onChange={edit}
        actions={[{ id: 'mask', label: '隐藏邮箱', icon: 'search' }]}
        onTransform={async (_id, text, _range, signal) => {
          await new Promise((done) => setTimeout(done, 950))
          signal.throwIfAborted()
          const safe = text.replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]+/g, '[邮箱已隐藏]')
          if (safe === text) throw Error('没有邮箱')
          return safe
        }}
        onAccept={() => notify('已更新草稿，请再次核对。')}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span role="status" style={{ flex: '1 1 160px' }}>
          {status}
        </span>
        <Button
          variant="secondary"
          onClick={() => {
            edit('测试账号 demo@example.com，请于本周五前确认。')
            notify('替换前请核对建议内容。')
          }}
        >
          重置草稿
        </Button>
      </div>
    </Card>
  )
}
