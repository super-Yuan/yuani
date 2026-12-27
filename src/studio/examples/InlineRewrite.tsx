import { useState } from 'react'
import { Card, Badge, InlineAssistant, Button } from '../../lib/Primitives.tsx'

export default function InlineRewrite() {
  const [draft, edit] = useState('本周已经完成了新版首页的全部交付工作。下周将会进行首批用户的回访工作。')
  const [saved, keep] = useState<string>()
  return (
    <Card
      style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', overflowWrap: 'anywhere' }}
    >
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>交付周报</strong>
        <Badge tone="primary">{saved === undefined ? '草稿' : '已采纳'}</Badge>
      </div>
      <InlineAssistant
        value={draft}
        context="选中一句，或直接处理全文"
        onChange={edit}
        actions={[
          { id: 'short', label: '精简措辞', icon: 'write' },
          { id: 'list', label: '拆分清单', icon: 'sparkles' },
        ]}
        onTransform={(id, text) =>
          id === 'short'
            ? text.replace(/已经|了|全部|工作|将会|进行/g, '').replace(/的交付/g, '交付')
            : text
                .split('。')
                .filter(Boolean)
                .map((s) => '• ' + s)
                .join('\n')
        }
        onAccept={() => keep(draft)}
      />
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ flex: '1 1 160px' }}>Ctrl / ⌘ + Enter 可执行首项操作。</span>
        <Button
          variant="secondary"
          disabled={saved === undefined}
          onClick={() => {
            edit(saved ?? '')
            keep(undefined)
          }}
        >
          撤销替换
        </Button>
      </div>
    </Card>
  )
}
