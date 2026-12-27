import { useState } from 'react'
import { Card, Button, Progress } from '../../lib/Primitives.tsx'
const stack = {
  display: 'grid',
  gap: 20,
  gridTemplateColumns: 'minmax(0,1fr)',
  maxWidth: 450,
  width: '100%',
  margin: 'auto',
}
const footer = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 10,
  background: 'var(--yuani-canvas)',
  padding: 14,
  borderRadius: 12,
  fontSize: 13,
} as const
export default function StorageBreakdown() {
  const [clean, clear] = useState(false)
  const [selected, set] = useState('')
  const segments = [
    { key: '照片', label: '照片', value: 43 },
    { key: '视频', label: '视频', value: 52 },
    { key: '缓存', label: '缓存', value: clean ? 0 : 12 },
  ]
  return (
    <Card style={stack}>
      <strong>云盘容量 · 100 GB</strong>
      <Progress mode="stacked" segments={segments} max={100} selectedKey={selected} onSegmentSelect={set} />
      <div style={footer}>
        <span>
          {selected
            ? selected + '占用 ' + segments.find((s) => s.key === selected)?.value + ' GB'
            : clean
              ? '剩余 5 GB'
              : '已超出 7 GB'}
        </span>
        <Button onClick={() => clear(!clean)}>{clean ? '撤销清理' : '清理缓存'}</Button>
      </div>
    </Card>
  )
}
