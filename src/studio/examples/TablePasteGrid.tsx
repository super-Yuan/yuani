import { useState } from 'react'
import { Button, Card, Table } from '../../lib/Primitives.tsx'
import { ClipboardCopy, RotateCcw } from 'lucide-react'

const crew = [
  { name: '顾澜', morning: 5, evening: 4 },
  { name: '陈星', morning: 4, evening: 4 },
  { name: '蒋云', morning: 4, evening: 3 },
]
function check(text: string, row: (typeof crew)[number]) {
  if (!Number.isInteger(Number(text)) || Number(text) < 0 || Number(text) > 8) return '请填写 0 至 8 的整数'
  if (row.morning + row.evening > 10) return '每日工时不能超过 10 小时'
}
export default function TablePasteGrid() {
  const [rows, change] = useState(crew)
  const [hint, report] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText('6\t3\n4\t5')
      report('已复制，请点选第一个早班并粘贴。')
    } catch {
      report('浏览器未授权复制，可从电子表格复制两行两列工时。')
    }
  }
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 16, marginInlineEnd: 'auto' }}>展厅排班 · 工时</strong>
        <Button variant="secondary" onClick={copy}>
          <ClipboardCopy size={15} aria-hidden />
          复制示例
        </Button>
        <Button
          variant="secondary"
          aria-label="重置排班"
          onClick={() => {
            change(crew)
            report('')
          }}
        >
          <RotateCcw size={15} aria-hidden />
        </Button>
      </div>
      <Table
        mode="editable"
        aria-label="展厅排班"
        rows={rows}
        rowKey={(r) => r.name}
        onChange={change}
        pasteable
        columns={[
          { key: 'name', title: '同事' },
          {
            key: 'morning',
            title: '早班',
            editable: true,
            validate: (text, row) => check(text, { ...row, morning: Number(text) }),
            sort: (a, b) => a.morning - b.morning,
          },
          {
            key: 'evening',
            title: '晚班',
            editable: true,
            validate: (text, row) => check(text, { ...row, evening: Number(text) }),
          },
          {
            key: 'hours',
            title: '合计',
            render: (r) => <strong>{r.morning + r.evening} h</strong>,
            summary: (visible) => visible.reduce((n, r) => n + r.morning + r.evening, 0) + ' h',
          },
        ]}
      />
      <div role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        {hint || '复制示例后选中早班单元格，按 Ctrl / ⌘ + V 粘贴。单班 0 至 8 小时，全天最多 10 小时。'}
      </div>
    </Card>
  )
}
