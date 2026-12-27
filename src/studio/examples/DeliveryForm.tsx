import { useState } from 'react'
import { PackageOpen, MapPin, Truck } from 'lucide-react'
import { Form, FormField, Input, Button, Badge, Card, Select, FormWhen } from '../../lib/Primitives.tsx'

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

export default function DeliveryForm() {
  const [detail, setDetail] = useState('')
  return (
    <Card style={stack}>
      <div style={row}>
        <PackageOpen size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>取走你的画册</strong>
        <Badge tone="primary">春日特刊</Badge>
      </div>
      <Form
        aria-label="画册配送"
        onValuesChange={() => setDetail('')}
        onFinish={(data) => {
          const pick = data.get('method') === '自取'
          setDetail(
            pick
              ? data.get('store') + ' · 到店取件'
              : data.get('address') + ' · ' + (data.get('time') ?? '全天可收'),
          )
        }}
      >
        <FormField label="领取方式" name="method">
          <Select defaultValue="自取">
            <option>自取</option>
            <option>送货上门</option>
          </Select>
        </FormField>
        <FormWhen name="method" is="自取">
          <div style={{ ...panel, ...row }}>
            <MapPin size={18} aria-hidden />
            每日 10:00 至 18:00 凭姓名领取
          </div>
          <FormField name="store" label="门店" required>
            <Select>
              <option>西桥书店</option>
              <option>江湾美术馆</option>
            </Select>
          </FormField>
        </FormWhen>
        <FormWhen name="method" is="送货上门">
          <div style={{ ...panel, ...row }}>
            <Truck size={18} aria-hidden />
            同城配送，预计次日送达
          </div>
          <FormField name="address" label="收件地址" required>
            <Input placeholder="道路、楼栋、门牌号" maxLength={80} />
          </FormField>
          <FormField name="timed" label="指定时段">
            <Input
              type="checkbox"
              value="yes"
              style={{ width: 18, height: 18, accentColor: 'var(--yuani-primary)' }}
            />
          </FormField>
          <FormWhen name="timed" is={(value) => value === 'yes'}>
            <FormField name="time" label="配送时段" required>
              <Select>
                <option>上午 9 点至 12 点</option>
                <option>下午 2 点至 5 点</option>
              </Select>
            </FormField>
          </FormWhen>
        </FormWhen>
        <FormField name="contact" label="领取人" required>
          <Input placeholder="填写姓名" maxLength={16} />
        </FormField>
        <div style={row}>
          <Button type="reset" variant="secondary">
            重置
          </Button>
          <Button type="submit" style={{ flex: '1 0 auto' }}>
            确认领取方式
          </Button>
        </div>
      </Form>
      {detail && (
        <div role="status" style={{ ...panel, background: 'var(--yuani-success-soft)' }}>
          {detail}
        </div>
      )}
    </Card>
  )
}
