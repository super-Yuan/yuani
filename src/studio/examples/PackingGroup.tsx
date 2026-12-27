import { useId, useRef, useState } from 'react'
import { Luggage, RotateCcw, Plus, X } from 'lucide-react'
import { Card, Input, Button, List, Checkbox, Progress, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const initial = [
  { name: '雨衣', packed: false },
  { name: '相机', packed: true },
  { name: '充电器', packed: false },
]
export default function PackingGroup() {
  const [items, update] = useState(initial)
  const [name, write] = useState('')
  const [message, warn] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const error = useId()
  const count = items.filter((i) => i.packed).length
  const done = items.length > 0 && items.length === count

  function add() {
    const value = name.trim()
    if (!value) warn('请先填写物品名称')
    else if (items.some((i) => i.name === value)) warn('清单中已有该物品')
    else {
      update([{ name: value, packed: false }, ...items])
      write('')
      warn('')
    }
    input.current?.focus()
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <Luggage aria-hidden size={20} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>打包清单</strong>
        <Badge tone={done ? 'success' : 'primary'} role="status">
          {done ? '全部装好' : '已装 ' + count + ' / ' + items.length}
        </Badge>
      </div>
      <Progress
        aria-label="装箱进度"
        value={count}
        max={items.length || 1}
        showLabel={false}
        tone={done ? 'success' : 'primary'}
      />
      <div style={{ ...stack, gap: 8 }}>
        <Input mode="group" aria-label="添加行李">
          <Input
            ref={input}
            aria-label="物品名称"
            value={name}
            placeholder="例如，遮阳帽"
            maxLength={30}
            aria-invalid={!!message}
            aria-describedby={message ? error : undefined}
            autoComplete="off"
            onChange={(e) => {
              write(e.currentTarget.value)
              warn('')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault()
                add()
              }
            }}
          />
          <Button onClick={add}>
            <Plus size={15} aria-hidden />
            添加
          </Button>
        </Input>
        {message && (
          <span id={error} role="alert" style={{ ...muted, color: 'var(--yuani-danger-text)' }}>
            {message}
          </span>
        )}
      </div>
      <List
        aria-label="打包清单"
        items={items}
        rowKey={(i) => i.name}
        bordered
        size="small"
        empty="还没有行李，添加一件试试。"
        renderItem={(item) => (
          <div style={row}>
            <label style={{ ...row, flex: 1, flexWrap: 'nowrap', minWidth: 0, cursor: 'pointer' }}>
              <Checkbox
                checked={item.packed}
                onChange={() => update(items.map((i) => (i === item ? { ...i, packed: !i.packed } : i)))}
              />
              <span
                style={{
                  overflowWrap: 'anywhere',
                  textDecoration: item.packed ? 'line-through' : undefined,
                  color: item.packed ? 'var(--yuani-muted)' : undefined,
                }}
              >
                {item.name}
              </span>
            </label>
            <Button
              variant="secondary"
              aria-label={'移除' + item.name}
              style={{ borderColor: 'transparent', minHeight: 30, width: 30, padding: 0 }}
              onClick={() => {
                update(items.filter((i) => i !== item))
                warn('')
                input.current?.focus()
              }}
            >
              <X size={15} aria-hidden />
            </Button>
          </div>
        )}
      />
      <div style={row}>
        <span style={{ ...muted, flex: '1 1 120px' }}>勾选已装好的物品。</span>
        <Button
          variant="secondary"
          onClick={() => {
            update(initial)
            write('')
            warn('')
          }}
        >
          <RotateCcw size={15} aria-hidden />
          重置清单
        </Button>
      </div>
    </Card>
  )
}
