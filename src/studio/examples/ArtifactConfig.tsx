import { useState } from 'react'
import { Card, Badge, Artifact } from '../../lib/Primitives.tsx'
const versions = [
  { id: 'error', title: '候选配置', format: 'json' as const, content: '{"delay": 5,}' },
  { id: 'ok', title: '通知配置', format: 'json' as const, content: '{"delay":10,"teams":["技术","运营"]}' },
]
export default function ArtifactConfig() {
  const [delay, save] = useState(5)
  const [file, note] = useState('')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <strong>通知策略</strong>
        <Badge tone="primary">当前延时 {delay} 分钟</Badge>
        {file && <Badge>已下载 {file}</Badge>}
      </div>
      <Artifact
        versions={versions}
        onDownload={(v) => note(v.title)}
        onRestore={(v) => {
          const config = JSON.parse(v.content)
          if (!Number.isInteger(config.delay) || config.delay < 1 || config.delay > 60)
            return '延时需为 1 至 60 的整数。'
          save(config.delay)
        }}
      />
    </Card>
  )
}
