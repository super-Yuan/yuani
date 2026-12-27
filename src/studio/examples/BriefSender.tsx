import { useState } from 'react'
import { Badge, Button, Card, Sender } from '../../lib/Primitives.tsx'
import { PanelsTopLeft } from 'lucide-react'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  gap: 'var(--yuani-space-4)',
}
const row = { display: 'flex', gap: 'var(--yuani-space-2)', alignItems: 'center', flexWrap: 'wrap' } as const
const panel = {
  padding: 'var(--yuani-space-3)',
  borderRadius: 'var(--yuani-radius-md)',
  background: 'var(--yuani-canvas)',
  lineHeight: 1.75,
  overflowWrap: 'anywhere',
} as const
const templates = [
  {
    id: 'roster',
    label: '排班表',
    icon: 'chart' as const,
    text: '按周展示门店排班，标出同一时段重复排班的员工。',
  },
  {
    id: 'feedback',
    label: '反馈清单',
    icon: 'search' as const,
    text: '按产品版本汇总用户反馈，支持按满意度筛选和查看原文。',
  },
  {
    id: 'review',
    label: '审批单',
    icon: 'write' as const,
    text: '创建活动经费申请单，校验金额和发票附件，提交后可查看审批进度。',
  },
]
export default function BriefSender() {
  const [draft, edit] = useState(templates[0].text)
  const [sent, save] = useState('')
  return (
    <Card style={frame}>
      <div style={row}>
        <PanelsTopLeft size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>页面需求助手</strong>
        <Badge tone="primary">本地草稿</Badge>
      </div>
      <Sender
        suggestions={templates}
        value={draft}
        onValueChange={edit}
        onSend={save}
        maxLength={240}
        placeholder="描述业务场景和需要的操作…"
        sendLabel="提交需求"
      />
      <div style={{ ...panel, display: 'grid', gap: 10 }}>
        <div style={row}>
          <strong style={{ marginRight: 'auto' }}>{sent ? '上次提交' : '起草提示'}</strong>
          {sent && (
            <Button variant="secondary" onClick={() => edit(sent)}>
              取回上条
            </Button>
          )}
        </div>
        <div role="status" style={{ whiteSpace: 'pre-wrap' }}>
          {sent || '选择上方模板，再补充谁来使用页面、关注哪些字段、需要执行什么操作。'}
        </div>
      </div>
    </Card>
  )
}
