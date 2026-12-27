import { useState } from 'react'
import { NotebookPen } from 'lucide-react'
import { Form, FormField, Input, Switch, Button, Card } from '../../lib/Primitives.tsx'

export default function FormDraftReview() {
  const [auto, setAuto] = useState(true)
  const [sent, setSent] = useState('')
  const row = { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <NotebookPen size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>展览立项申请</strong>
        <label style={row}>
          <Switch checked={auto} onChange={(event) => setAuto(event.currentTarget.checked)} />
          自动保存
        </label>
      </div>
      <Form
        aria-label="展览立项"
        draftKey="example:exhibition:v1"
        draftFields={['project', 'venue']}
        showChanges
        autoSave={auto ? 750 : false}
        onValuesChange={() => setSent('')}
        onFinish={(data) => setSent('已在本机确认 · ' + data.get('project'))}
      >
        <FormField label="项目名称" name="project" required>
          <Input defaultValue="水岸摄影展" maxLength={50} />
        </FormField>
        <FormField
          label="展览地点"
          name="venue"
          required
          hint="草稿仅保存在当前标签页，刷新后可主动恢复。"
        >
          <Input defaultValue="西岸艺术馆 · 2 号厅" maxLength={60} />
        </FormField>
        <div style={row}>
          <Button type="submit">确认申请</Button>
          <Button type="reset" variant="secondary">
            重置表单
          </Button>
          <span role="status">{sent}</span>
        </div>
      </Form>
    </Card>
  )
}
