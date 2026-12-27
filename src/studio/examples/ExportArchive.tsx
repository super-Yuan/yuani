import { useState } from 'react'
import { Card, DataExporter } from '../../lib/Primitives.tsx'
const archive = {
  columns: ['档案号', '题名', '年份', '内部备注'],
  rows: [
    ['0001', '桥梁影像', '2024', '复核中'],
    ['0002', '旧城街巷', '2025', '二次扫描'],
  ],
  numericColumns: ['年份'],
}
export default function ExportArchive() {
  const [summary, setSummary] = useState('')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <strong>公开档案目录</strong>
      <small style={{ color: 'var(--yuani-muted)' }}>仅导出公开字段，内部备注留在原表。</small>
      <DataExporter
        data={archive}
        columns={['档案号', '题名', '年份']}
        defaultFormat="json"
        filename="公开档案目录"
        onExport={(next, format) => setSummary(format.toUpperCase() + ' · ' + next.columns.join(' / '))}
      />
      <span role="status">{summary}</span>
    </Card>
  )
}
