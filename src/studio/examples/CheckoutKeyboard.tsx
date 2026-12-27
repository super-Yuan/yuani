import { useState } from 'react'
import { Wallet } from 'lucide-react'
import { NumberKeyboard, Button, Badge, Card } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const panel = {
  ...stack,
  gap: 8,
  background: 'var(--yuani-canvas)',
  padding: 16,
  borderRadius: 12,
  overflowWrap: 'anywhere',
} as const

export default function CheckoutKeyboard() {
  const [amount, change] = useState('')
  const [paid, save] = useState('')
  function edit(value: string) {
    change(value)
    save('')
  }
  return (
    <Card style={{ ...stack, maxWidth: 440, margin: 'auto' }}>
      <div style={row}>
        <Wallet size={19} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>书店收银台</strong>
        <Badge tone={paid ? 'success' : 'neutral'}>{paid ? '模拟收款完成' : '模拟结算'}</Badge>
      </div>
      <div style={panel}>
        <span>应收 ¥68.50</span>
        <strong style={{ fontSize: 22 }} role="status">
          {paid
            ? '找零 ¥' + ((Math.round(Number(paid) * 100) - 6850) / 100).toFixed(2)
            : '请录入实收金额'}
        </strong>
      </div>
      <div style={row}>
        {['68.50', '100', '200'].map((value) => (
          <Button style={{ flex: 1 }} key={value} variant="secondary" onClick={() => edit(value)}>
            {value === '68.50' ? '正好' : '¥' + value}
          </Button>
        ))}
      </div>
      <NumberKeyboard
        mode="amount"
        label="实收金额"
        min={68.5}
        max={9999}
        confirmLabel="收款"
        value={amount}
        onChange={edit}
        onConfirm={save}
      />
    </Card>
  )
}
