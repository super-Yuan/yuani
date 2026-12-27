import { useState } from 'react'
import { Button, Card, JsonViewer } from '../../lib/Primitives.tsx'

const sample = '{"status":200,"data":{"name":"风铃","price":34,"note":null}}'
export default function InspectJson() {
  const [text, edit] = useState(sample)
  let value: unknown
  let valid = true
  try {
    value = JSON.parse(text)
  } catch {
    valid = false
  }
  return (
    <Card style={{ display: 'grid', gap: 12, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'space-between' }}>
        <strong>接口响应</strong>
        <Button variant="secondary" onClick={() => edit(sample)}>
          恢复样例
        </Button>
      </div>
      <textarea
        aria-label="原始 JSON"
        className="yuani-input"
        rows={3}
        style={{ resize: 'vertical', width: '100%', fontFamily: 'monospace' }}
        maxLength={200000}
        value={text}
        onChange={(e) => edit(e.currentTarget.value)}
        aria-invalid={!valid}
      />
      {valid ? (
        <JsonViewer value={value} />
      ) : (
        <span role="alert" style={{ color: 'var(--yuani-danger-text)' }}>
          无法解析 JSON，请检查引号、逗号和括号。
        </span>
      )}
    </Card>
  )
}
