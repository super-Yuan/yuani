import { useState } from 'react'
import { Card, FieldMapper, type MappingPreset } from '../../lib/Primitives.tsx'

export default function MappingLibrary() {
  const [presets, setPresets] = useState<MappingPreset[]>([
    {
      name: '按仓库编号',
      mapping: [
        { target: '位置', source: '库位码', type: 'text' },
        { target: '备注', source: '仓库名', type: 'text' },
      ],
    },
  ])
  const [applied, setApplied] = useState('')
  const data = {
    columns: ['仓库名', '库位码'],
    numericColumns: [],
    rows: [
      ['虹桥仓', 'WH-21'],
      ['浦东仓', 'WH-32'],
    ],
  }
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <FieldMapper
        aria-label="仓库导入预设"
        data={data}
        targets={[
          { name: '位置', aliases: ['仓库名'], required: true },
          { name: '备注', aliases: ['库位码'] },
        ]}
        presets={presets}
        onSavePreset={(preset) => setPresets([...presets, preset])}
        onApply={(next) => setApplied(next.rows.map((row) => row[0]).join('、'))}
      />
      <span>
        已有 {presets.length} 套预设{applied ? ' · 位置为 ' + applied : ''}
      </span>
    </Card>
  )
}
