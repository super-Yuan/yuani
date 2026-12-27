import { useState } from 'react'
import { Card, Button, DataImporter, Badge } from '../../lib/Primitives.tsx'
export default function ImportSurvey() {
  const [demo, setDemo] = useState(false)
  const [receipt, setReceipt] = useState('')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ marginRight: 'auto' }}>调研回收</strong>
        <Button variant="secondary" onClick={() => setDemo(!demo)}>
          {demo ? '选择工作簿' : '使用 JSON 样例'}
        </Button>
      </div>
      <DataImporter
        key={String(demo)}
        defaultText={demo ? '[{"城市":"杭州","满意度":5},{"城市":"苏州","满意度":4}]' : ''}
        onImport={(next) => setReceipt(next.columns.join('、') + ' · ' + next.rows.length + ' 份答卷')}
      />
      {receipt && (
        <div>
          <Badge tone="success">{receipt}</Badge>
        </div>
      )}
    </Card>
  )
}
