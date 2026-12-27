import { useRef, useState } from 'react'
import { Package, PackageOpen, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { List, Button, Card, Input, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const initial = [
  { name: '明信片', qty: 3 },
  { name: '画册', qty: 1 },
]
export default function ParcelList() {
  const [items, set] = useState(initial),
    [note, type] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const total = items.reduce((sum, item) => sum + item.qty, 0)
  function add() {
    const name = note.trim()
    if (!name) return
    set(
      items.some((item) => item.name === name)
        ? items.map((item) => (item.name === name ? { name, qty: item.qty + 1 } : item))
        : [{ name, qty: 1 }, ...items],
    )
    type('')
    input.current?.focus()
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <Package size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>寄件清单</strong>
        <Badge tone="primary" role="status">
          {total} 件
        </Badge>
      </div>
      <form
        style={{ ...row, flexWrap: 'nowrap' }}
        onSubmit={(event) => {
          event.preventDefault()
          add()
        }}
      >
        <Input
          ref={input}
          aria-label="物品名称"
          placeholder="填写物品名称"
          maxLength={16}
          value={note}
          onChange={(event) => type(event.currentTarget.value)}
        />
        <Button type="submit" disabled={!note.trim()} style={{ flex: 'none' }}>
          <Plus aria-hidden size={15} />
          添加
        </Button>
      </form>
      <List
        bordered
        size="small"
        items={items}
        rowKey={(item) => item.name}
        header={
          <div style={{ ...row, justifyContent: 'space-between' }}>
            <span>箱内物品</span>
            <span style={{ ...muted, fontWeight: 400 }}>{items.length} 种</span>
          </div>
        }
        footer="再次添加同名物品会累加数量。"
        empty={
          <div style={{ ...stack, justifyItems: 'center', gap: 8 }}>
            <PackageOpen aria-hidden color="var(--yuani-control-border)" size={30} />
            还没有装入物品
          </div>
        }
        renderItem={({ name, qty }) => (
          <div style={{ ...row, flexWrap: 'nowrap' }}>
            <span style={{ marginRight: 'auto' }}>{name}</span>
            <Badge>× {qty}</Badge>
            <Button
              variant="secondary"
              aria-label={'删除' + name}
              style={{ border: 0, padding: 8 }}
              onClick={() => set(items.filter((item) => item.name !== name))}
            >
              <Trash2 size={15} aria-hidden />
            </Button>
          </div>
        )}
      />
      <Button
        variant="secondary"
        disabled={items === initial && !note}
        onClick={() => {
          set(initial)
          type('')
        }}
      >
        <RotateCcw aria-hidden size={14} />
        恢复示例
      </Button>
    </Card>
  )
}
