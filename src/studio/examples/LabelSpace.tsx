import { useState } from 'react'
import { Tags, Check } from 'lucide-react'
import { Card, Space, Button, Slider, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const labels = ['木工', '胶片摄影', '旧书', '攀岩', '盆景', '小剧场', '自行车', '版画', '播客', '自然观察']
export default function LabelSpace() {
  const [gap, adjust] = useState(12),
    [tags, select] = useState(['胶片摄影', '版画'])
  return (
    <Card style={stack}>
      <div style={row}>
        <Tags aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>兴趣画布</strong>
        <Badge role="status" tone="primary">
          已选 {tags.length} 项
        </Badge>
      </div>
      <Space animated size={gap} style={{ borderRadius: 12, background: 'var(--yuani-canvas)', padding: 16 }}>
        {labels.map((name) => {
          const selected = tags.includes(name)
          return (
            <Button
              key={name}
              style={{ borderRadius: 20 }}
              variant={selected ? 'primary' : 'secondary'}
              aria-pressed={selected}
              onClick={() => select(selected ? tags.filter((x) => x !== name) : [...tags, name])}
            >
              {selected && <Check size={14} aria-hidden />}
              {name}
            </Button>
          )
        })}
      </Space>
      <Space justify="space-between">
        <strong>标签间距</strong>
        <span>{gap} px</span>
      </Space>
      <Slider aria-label="标签间距" value={gap} onChange={adjust} min={4} max={24} step={4} />
      <Space justify="end">
        <Button
          variant="secondary"
          onClick={() => {
            select([])
            adjust(12)
          }}
        >
          清空选择
        </Button>
      </Space>
    </Card>
  )
}
