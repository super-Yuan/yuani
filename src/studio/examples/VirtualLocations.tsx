import { useId, useState } from 'react'
import { Badge, Card, Select } from '../../lib/Primitives.tsx'

const locations = Array.from({ length: 10000 }, (_, i) => {
  const zone = String.fromCharCode(65 + Math.floor(i / 1000))
  const code = zone + '-' + String((i % 1000) + 1).padStart(4, '0')
  return { value: code, label: zone + ' 区 · ' + code }
})

export default function VirtualLocations() {
  const id = useId()
  const [location, choose] = useState('D-0320')
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div className="yuani-field-heading">
        <strong>画册入库</strong>
        <Badge tone="primary">10,000 个库位</Badge>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>目标库位</label>
        <Select
          id={id}
          mode="search"
          virtual
          options={locations}
          value={location}
          onChange={choose}
          placeholder="输入库位编号，如 D-0320"
        />
      </div>
      <div className="yuani-field-heading" role="status">
        <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>入库标签</span>
        <strong style={{ color: 'var(--yuani-primary)', letterSpacing: 2 }}>{location || '待选择'}</strong>
      </div>
    </Card>
  )
}
