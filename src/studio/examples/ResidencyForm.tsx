import { useState } from 'react'
import { House, CircleCheck } from 'lucide-react'
import {
  Form,
  FormField,
  Input,
  Button,
  Badge,
  Card,
  FormStep,
  Select,
  Checkbox,
} from '../../lib/Primitives.tsx'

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

const names = ['申请人', '创作计划', '确认资料']
export default function ResidencyForm() {
  const [step, go] = useState(0)
  const [data, preview] = useState<FormData>()
  const [done, complete] = useState(false)
  return (
    <Card style={stack}>
      <div style={row}>
        <House size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>山居创作驻留</strong>
        <Badge tone={done ? 'success' : 'primary'}>
          {done ? '已完成' : step + 1 + ' / ' + names.length}
        </Badge>
      </div>
      {done ? (
        <>
          <div style={{ ...panel, background: 'var(--yuani-success-soft)' }} role="status">
            <strong style={row}>
              <CircleCheck aria-hidden size={18} color="var(--yuani-success-text)" />
              已生成驻留申请
            </strong>
            <span>
              {String(data?.get('artist'))} · {String(data?.get('medium'))}
            </span>
            <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
              本次申请仅在当前页面演示。
            </span>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              complete(false)
              go(0)
              preview(undefined)
            }}
          >
            重新填写
          </Button>
        </>
      ) : (
        <Form
          aria-label="山居驻留申请"
          steps={names}
          submitLabel="确认申请"
          onStepChange={go}
          onValuesChange={(_, next) => preview(next)}
          onFinish={(next) => {
            preview(next)
            complete(true)
          }}
        >
          <FormStep index={0}>
            <FormField label="姓名" name="artist" required>
              <Input placeholder="用于制作驻留名牌" maxLength={20} />
            </FormField>
            <FormField label="联系邮箱" name="email" required>
              <Input type="email" placeholder="name@example.com" />
            </FormField>
          </FormStep>
          <FormStep index={1}>
            <FormField label="创作方向" name="medium" required>
              <Select defaultValue="插画">
                <option>插画</option>
                <option>写作</option>
                <option>摄影</option>
              </Select>
            </FormField>
            <FormField label="计划摘要" name="plan" required>
              <Input
                mode="textarea"
                rows={3}
                maxLength={120}
                showCount
                placeholder="想在山中完成什么作品？"
              />
            </FormField>
          </FormStep>
          <FormStep index={2}>
            <div style={panel}>
              {['artist', 'email', 'medium', 'plan'].map((name, i) => (
                <div key={name} style={{ display: 'grid', gridTemplateColumns: '5em 1fr', gap: 12 }}>
                  <span style={{ color: 'var(--yuani-muted)' }}>
                    {['姓名', '联系邮箱', '创作方向', '计划摘要'][i]}
                  </span>
                  <span>{String(data?.get(name) ?? '')}</span>
                </div>
              ))}
            </div>
            <FormField label="我已核对以上信息" name="confirmed" required>
              <Checkbox />
            </FormField>
          </FormStep>
        </Form>
      )}
    </Card>
  )
}
