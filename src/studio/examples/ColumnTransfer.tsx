import { useState } from 'react'
import { Columns3 } from 'lucide-react'
import { Button, Card, Transfer } from '../../lib/Primitives.tsx'

const fields = [
  { value: 'project', label: '项目', example: '画册', disabled: true },
  { value: 'lead', label: '负责人', example: '周屿' },
  { value: 'due', label: '截止日期', example: '08/12' },
  { value: 'priority', label: '优先级', example: '高' },
  { value: 'status', label: '状态', example: '制作中' },
  { value: 'progress', label: '进度', example: '62%' },
]
const basic = ['project', 'progress']
const row = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } as const
export default function ColumnTransfer() {
  const [columns, setColumns] = useState(basic)
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <div style={row}>
        <Columns3 aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginInlineEnd: 'auto' }}>报表列</strong>
        <Button
          variant="secondary"
          disabled={columns.join() === basic.join()}
          onClick={() => setColumns(basic)}
        >
          精简列
        </Button>
        <Button
          variant="secondary"
          disabled={columns.length === fields.length}
          onClick={() => setColumns(fields.map((f) => f.value))}
        >
          全部列
        </Button>
      </div>
      <Transfer
        items={fields}
        titles={['隐藏', '显示']}
        searchable={false}
        value={columns}
        onChange={setColumns}
        aria-label="选择报表列"
      />
      <div style={{ display: 'grid', gap: 10 }}>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>数据预览 · {columns.length} 列</span>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(64px,1fr))',
            gap: 1,
            padding: 1,
            borderRadius: 10,
            overflow: 'hidden',
            background: 'var(--yuani-border)',
          }}
        >
          {columns.map((key) => {
            const field = fields.find((f) => f.value === key)!
            return (
              <div key={key} style={{ textAlign: 'center', background: 'var(--yuani-surface)' }}>
                <div
                  style={{
                    paddingBlock: 6,
                    fontSize: 12,
                    color: 'var(--yuani-muted)',
                    background: 'var(--yuani-canvas)',
                  }}
                >
                  {field.label}
                </div>
                <div
                  style={{
                    paddingBlock: 8,
                    fontSize: 13,
                    fontWeight: 550,
                    color: key === 'progress' ? 'var(--yuani-primary)' : undefined,
                  }}
                >
                  {field.example}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
