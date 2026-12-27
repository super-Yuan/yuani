import { useState } from 'react'
import { Printer, Check } from 'lucide-react'
import { Form, FormField, Input, Button, Badge, Card, Select } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const panel = {
  ...stack,
  padding: 16,
  gap: 8,
  background: 'var(--yuani-canvas)',
  borderRadius: 12,
  overflowWrap: 'anywhere',
} as const

const currency = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' })
function estimate(copies: number, pages: number, type: string) {
  return copies * pages * (type === '彩色' ? 0.36 : 0.12)
}
export default function BudgetForm() {
  const [price, quote] = useState(estimate(20, 16, '彩色'))
  const [receipt, save] = useState('')
  return (
    <Card style={stack}>
      <div style={row}>
        <Printer aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>画册印刷报价</strong>
        <Badge tone="primary">本地估算</Badge>
      </div>
      <Form
        aria-label="画册印刷"
        layout="horizontal"
        onValuesChange={(_, data) => {
          save('')
          quote(
            estimate(
              Number(data.get('print.copies')),
              Number(data.get('print.pages')),
              String(data.get('print.color')),
            ),
          )
        }}
        validate={(data) => ({
          'print.pages':
            Number(data.get('print.pages')) % 4 ? '骑马钉装订的页数需为 4 的倍数。' : undefined,
        })}
        onFinish={(_, values) => {
          const project = values.project as { title: string }
          const print = values.print as { copies: string; pages: string; color: string }
          save(
            project.title + ' · ' + print.color + ' ' + print.pages + ' 页 × ' + print.copies + ' 本',
          )
        }}
      >
        <FormField name="project.title" label="项目名称" required>
          <Input defaultValue="夏日标本集" maxLength={36} />
        </FormField>
        <FormField name="print.color" label="色彩">
          <Select defaultValue="彩色">
            <option>彩色</option>
            <option>黑白</option>
          </Select>
        </FormField>
        <FormField name="print.pages" label="每本页数" required hint="骑马钉装订，每 4 页为一组。">
          <Input type="number" min={4} max={80} defaultValue={16} />
        </FormField>
        <FormField name="print.copies" label="印刷册数" required>
          <Input type="number" min={1} max={1000} defaultValue={20} />
        </FormField>
        <div style={{ ...panel, background: 'var(--yuani-primary-soft)' }}>
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>预估印刷费</span>
          <strong
            style={{ fontSize: 24, color: 'var(--yuani-primary)', fontVariantNumeric: 'tabular-nums' }}
            aria-live="polite"
          >
            {price > 0 ? currency.format(price) : '—'}
          </strong>
          {receipt && (
            <span style={row} role="status">
              <Check aria-hidden size={16} />
              {receipt}
            </span>
          )}
        </div>
        <div style={row}>
          <Button variant="secondary" type="reset">
            还原
          </Button>
          <Button type="submit" style={{ flex: '1 0 auto' }}>
            生成报价单
          </Button>
        </div>
      </Form>
    </Card>
  )
}
