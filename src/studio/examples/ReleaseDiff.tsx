import { useState } from 'react'
import { Button, Card, DiffViewer } from '../../lib/Primitives.tsx'

function config(level: number) {
  return [
    '[worker]',
    'threads = ' + [2, 4, 8][level],
    'retry = 3',
    'delay = 80',
    'pool = shared',
    'encoding = UTF-8',
    'locale = zh-CN',
    'debug = false',
    '[cache]',
    'ttl = ' + [30, 45, 60][level],
    'limit = 128',
    'trace = false',
    '[output]',
    'format = ' + (level === 2 ? 'csv' : 'json'),
  ].join('\n')
}
export default function ReleaseDiff() {
  const [target, select] = useState(2)
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>发布配置</strong>
        {[1, 2].map((n) => (
          <Button
            key={n}
            variant={target === n ? 'primary' : 'secondary'}
            aria-pressed={target === n}
            onClick={() => select(n)}
          >
            候选 {n}
          </Button>
        ))}
      </div>
      <DiffViewer
        key={target}
        before={config(0)}
        after={config(target)}
        beforeLabel="线上环境"
        afterLabel={'候选 ' + target}
        contextLines={1}
        maxHeight={264}
      />
    </Card>
  )
}
