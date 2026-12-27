import { useState } from 'react'
import { ClipboardCheck, Pencil } from 'lucide-react'
import { Form, FormField, FormSection, Input, Badge, Button, Card } from '../../lib/Primitives.tsx'

export default function FormReadSections() {
  const [locked, setLocked] = useState(false)
  const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <strong>场地使用申请</strong>
        <Badge tone={locked ? 'success' : 'primary'}>{locked ? '只读审阅' : '编辑中'}</Badge>
        {locked && (
          <Button style={{ marginLeft: 'auto' }} variant="secondary" onClick={() => setLocked(false)}>
            <Pencil size={15} aria-hidden />
            继续编辑
          </Button>
        )}
      </div>
      <Form aria-label="场地申请" readOnly={locked} showChanges onFinish={() => setLocked(true)}>
        <FormSection title="活动信息" description="填写对外公示的活动名称与人数。">
          <FormField label="活动名称" name="event" required>
            <Input defaultValue="春季旧书交换日" />
          </FormField>
          <FormField label="预计人数" name="count" required>
            <Input type="number" min={1} max={120} defaultValue={60} />
          </FormField>
        </FormSection>
        <FormSection title="场地安排">
          <FormField label="使用区域" name="hall" required>
            <Input defaultValue="中庭 · 北区" />
          </FormField>
          <FormField label="设备清单" name="supply">
            <Input defaultValue="长桌 8 张，折叠椅 16 把" />
          </FormField>
        </FormSection>
        {!locked && (
          <Button type="submit">
            <ClipboardCheck size={16} aria-hidden />
            校验并审阅
          </Button>
        )}
      </Form>
    </Card>
  )
}
