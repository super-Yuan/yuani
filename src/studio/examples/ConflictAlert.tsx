import { useId, useState } from 'react'
import { FilePenLine, RotateCcw } from 'lucide-react'
import { Alert, Button, Card, Radio } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const drafts = [
  ['本地草稿', '海风从南面来，吹动了窗边的风铃。'],
  ['云端版本', '窗边的风铃响了，潮水正慢慢退去。'],
]
export default function ConflictAlert() {
  const [selected, select] = useState(0),
    [done, confirm] = useState(false)
  const id = useId()
  return (
    <Card style={stack}>
      <div style={row}>
        <FilePenLine size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16 }}>海边手记.md</strong>
      </div>
      <Alert
        tone={done ? 'success' : 'danger'}
        title={done ? '已保留' + drafts[selected][0] : '发现两个不同版本'}
      >
        {done ? '示例已更新，可重新比较。' : '同一段落被同时修改，请选择要保留的内容。'}
      </Alert>
      <div role="radiogroup" aria-label="保留版本" style={{ ...stack, gap: 10 }}>
        {drafts.map(([title, line], i) =>
          done && i !== selected ? null : (
            <label
              key={title}
              style={{
                ...stack,
                padding: 14,
                borderRadius: 10,
                gap: 8,
                cursor: done ? 'default' : 'pointer',
                background: selected === i ? 'var(--yuani-primary-soft)' : 'var(--yuani-canvas)',
              }}
            >
              <span style={row}>
                {!done && <Radio name={id} checked={selected === i} onChange={() => select(i)} />}
                <strong>{title}</strong>
              </span>
              <span style={{ fontSize: 13, lineHeight: 1.7 }}>{line}</span>
            </label>
          ),
        )}
      </div>
      <Button variant={done ? 'secondary' : 'primary'} onClick={() => confirm(!done)}>
        {done && <RotateCcw size={15} aria-hidden />}
        {done ? '重新比较' : '保留所选版本'}
      </Button>
    </Card>
  )
}
