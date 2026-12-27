import { useState } from 'react'
import { Extraction } from '../../lib/Primitives.tsx'
export default function ExtractionProof() {
  const [result, set] = useState('')
  const items = [
    {
      id: 'AP-7',
      title: '展览物料',
      text: '项目：展览物料，申请部门：策划组，数量：3O',
      confidence: { title: 0.98, team: 0.91, count: 0.58 },
    },
    { id: 'AP-8', title: '场地指引', text: '项目：场地指引，数量：12', confidence: { title: 99, count: 93 } },
  ] as const
  const fields = [
    { key: 'title', label: '项目', required: true },
    { key: 'team', label: '申请部门', required: true },
    { key: 'count', label: '数量', required: true },
  ]
  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Extraction
        text=""
        items={items}
        fields={fields}
        onBatchConfirm={(rows) => {
          const bad = rows.find((row) => !/^\d+$/.test(row.values.count))
          if (bad) return bad.id + ' 的数量须为整数，请核对字母 O 和数字 0。'
          set(
            rows
              .map((row) => row.id + ' · ' + row.values.team + ' · ' + row.values.count + ' 件')
              .join(' / '),
          )
        }}
      />
      <div role="status">{result || '将第一条数量校正为 30，再为第二条补录申请部门。'}</div>
    </div>
  )
}
