import { useState } from 'react'
import { Video, Receipt } from 'lucide-react'
import { TimePicker, Card, Badge, Button, Form, FormField, Segmented } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const panel = { ...stack, padding: 16, gap: 8, borderRadius: 12, background: 'var(--yuani-canvas)' }
const note = { color: 'var(--yuani-muted)', fontSize: 13 }

export default function RentalDuration() {
  const [units, setUnits] = useState('1 套')
  const [duration, preview] = useState(90)
  const [receipt, save] = useState('')
  const fee = (duration / 30) * 18 * parseInt(units)
  return (
    <Card style={stack}>
      <div style={row}>
        <Video aria-hidden color="var(--yuani-primary)" size={19} />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>摄影器材租赁</strong>
        <Badge tone="primary">半小时起租</Badge>
      </div>
      <Form
        aria-label="器材租用"
        onReset={() => {
          setUnits('1 套')
          preview(90)
          save('')
        }}
        onFinish={(data) => save(units + ' · ' + data.get('duration') + ' 分钟 · ¥' + fee)}
      >
        <Segmented
          block
          aria-label="租用数量"
          options={['1 套', '2 套', '3 套']}
          value={units}
          onChange={(value) => {
            setUnits(value)
            save('')
          }}
        />
        <FormField name="duration" label="租用时长" required>
          <TimePicker
            mode="duration"
            min={30}
            max={480}
            step={30}
            defaultValue={90}
            presets={[30, 60, 90, 120, 240, 480]}
            onChange={(value) => {
              preview(value)
              save('')
            }}
          />
        </FormField>
        <div style={panel}>
          <span style={note}>每套每半小时 ¥18 · 共 {duration / 30} 个计费时段</span>
          <strong style={{ fontSize: 23 }}>¥{fee}</strong>
          {receipt && (
            <span style={row} role="status">
              <Receipt aria-hidden size={16} />
              {receipt}
            </span>
          )}
        </div>
        <div style={row}>
          <Button variant="secondary" type="reset">
            重置
          </Button>
          <Button type="submit" style={{ flex: 1 }}>
            生成报价
          </Button>
        </div>
      </Form>
    </Card>
  )
}
