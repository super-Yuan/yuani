import { useState } from 'react'
import { Card, FieldMapper } from '../../lib/Primitives.tsx'

export default function BalanceMapping() {
  const [total, setTotal] = useState('')
  const data = {
    columns: ['记账日', '实付金额', '已核对'],
    numericColumns: [],
    rows: [
      ['2026/3/12', '¥1,260.50', '是'],
      ['2026年3月16日', '32.80', '否'],
      ['2026-03-18', '472', '是'],
    ],
  }
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <FieldMapper
        aria-label="账单类型转换"
        data={data}
        targets={[
          { name: '日期', aliases: ['记账日'], type: 'date', required: true },
          { name: '金额', aliases: ['实付金额'], type: 'number', required: true },
          { name: '已核对', type: 'boolean' },
        ]}
        onApply={(next) => {
          if (!next.numericColumns.includes('金额')) return '金额需要转换为数值。'
          setTotal(next.rows.reduce((sum, row) => sum + Number(row[1]), 0).toFixed(2))
        }}
      />
      {total && <strong>应付合计 · ¥{total}</strong>}
    </Card>
  )
}
