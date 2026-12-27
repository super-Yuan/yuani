import { useState } from 'react'
import { ReceiptText } from 'lucide-react'
import { Card, InlineEdit, Button } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const heading = { fontSize: 16, marginInlineEnd: 'auto' }

const initial = [
  { name: '海报设计', count: 2, price: '760' },
  { name: '展签排版', count: 16, price: '35' },
  { name: '地图绘制', count: 1, price: '1280' },
]
export default function QuickPrices() {
  const [items, update] = useState(initial)
  const [revision, reset] = useState(0)
  const cents = items.reduce((sum, item) => sum + Math.round(Number(item.price) * 100) * item.count, 0)
  return (
    <Card style={stack}>
      <div style={row}>
        <ReceiptText size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={heading}>设计服务报价</strong>
        <Button
          variant="secondary"
          onClick={() => {
            reset(revision + 1)
            update(initial)
          }}
        >
          恢复报价
        </Button>
      </div>
      <small style={{ color: 'var(--yuani-muted)' }}>
        点击单价修改，金额以元计，最多保留两位小数。
      </small>
      {items.map((item) => (
        <div
          key={item.name + revision}
          style={{ ...row, borderBottom: '1px solid var(--yuani-border)', paddingBottom: 10 }}
        >
          <strong style={{ flex: '1 1 108px' }}>
            {item.name} × {item.count}
          </strong>
          <InlineEdit
            aria-label={item.name + '单价'}
            value={item.price}
            required
            maxLength={9}
            validate={(value) =>
              /^\d{1,6}(\.\d{1,2})?$/.test(value) && Number(value) > 0
                ? undefined
                : '请输入大于 0 的单价，整数最多 6 位，小数最多 2 位。'
            }
            onChange={(price) =>
              update(items.map((entry) => (entry === item ? { ...entry, price } : entry)))
            }
          />
        </div>
      ))}
      <strong role="status" style={{ textAlign: 'right', fontSize: 18, color: 'var(--yuani-primary)' }}>
        合计 ¥{(cents / 100).toFixed(2)}
      </strong>
    </Card>
  )
}
