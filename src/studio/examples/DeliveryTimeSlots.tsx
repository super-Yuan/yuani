import { useState } from 'react'
import { Truck, MapPin } from 'lucide-react'
import { TimePicker, Card, Badge, Button, Segmented } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const panel = { ...stack, padding: 16, gap: 8, borderRadius: 12, background: 'var(--yuani-canvas)' }
const note = { color: 'var(--yuani-muted)', fontSize: 13 }

const windows = [
  { value: '09:00–11:00', fee: 6, group: '上午' },
  { value: '11:00–13:00', fee: 8, group: '上午' },
  { value: '14:00–16:00', fee: 0, group: '下午' },
  { value: '16:00–18:00', fee: 6, group: '下午' },
  { value: '18:00–20:00', fee: 10, group: '晚间' },
]
export default function DeliveryTimeSlots() {
  const [day, setDay] = useState('今天')
  const [slot, pick] = useState('14:00–16:00')
  const [saved, save] = useState(false)
  const options = windows.map((w, index) => {
    const disabled = day === '今天' && index < 2
    return { ...w, disabled, hint: disabled ? '已截单' : w.fee ? '运费 ¥' + w.fee : '免运费' }
  })
  const current = options.find((w) => w.value === slot)
  return (
    <Card style={stack}>
      <div style={row}>
        <Truck size={20} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>鲜花配送</strong>
        <Badge tone={saved ? 'success' : 'primary'}>{saved ? '配送已安排' : '同城送达'}</Badge>
      </div>
      <Segmented
        block
        aria-label="配送日期"
        options={['今天', '明天']}
        value={day}
        onChange={(value) => {
          setDay(value)
          pick('')
          save(false)
        }}
      />
      <TimePicker
        mode="slots"
        aria-label="送达时间"
        placeholder="选择送达时间"
        options={options}
        value={slot}
        onChange={(value) => {
          pick(value)
          save(false)
        }}
      />
      <div style={panel} role="status">
        <span style={{ ...row, ...note }}>
          <MapPin size={15} aria-hidden />
          溪岸路 18 号 · 一层前台
        </span>
        <strong>{current ? day + ' ' + slot : '尚未选择配送时间'}</strong>
        <span style={row}>
          <span style={{ marginRight: 'auto' }}>花束 ¥128{current ? ' · ' + current.hint : ''}</span>
          <strong style={{ fontSize: 20 }}>¥{128 + (current?.fee ?? 0)}</strong>
        </span>
      </div>
      <Button disabled={!current || saved} onClick={() => save(true)}>
        {saved ? '已保存配送时间' : '确认配送时间'}
      </Button>
    </Card>
  )
}
