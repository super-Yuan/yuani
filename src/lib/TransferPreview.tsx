import { Table } from './Table.tsx'
import type { Dataset } from './tabular.ts'
export function TransferPreview({ data, total = data.rows.length }: { data: Dataset; total?: number }) {
  return (
    <div className="yuani-transfer-preview">
      <span>
        预览前 {Math.min(5, data.rows.length)} 行 · 共 {total} 行 / {data.columns.length} 列
      </span>
      <Table<{ row: string[]; index: number }>
        aria-label="数据预览"
        density="compact"
        rows={data.rows.slice(0, 5).map((row, index) => ({ row, index }))}
        columns={data.columns.map((name, i) => ({
          key: name,
          title: name,
          render: ({ row }) => <span title={row[i]}>{row[i]?.slice(0, 100) || '—'}</span>,
        }))}
        rowKey={(item) => item.index}
      />
    </div>
  )
}
