import { useState } from 'react'
import { Badge, Button, Card, Prompts } from '../../lib/Primitives.tsx'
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
const guide: Record<string, { label: string; answer: string; next: string[] }> = {
  start: { label: '发布助手', answer: '准备上线了。先检查哪个环节？', next: ['qa', 'launch'] },
  qa: { label: '发布前检查', answer: '核对本次变更，优先回归登录、下单和支付。', next: ['mobile', 'data'] },
  launch: {
    label: '发布后观察',
    answer: '先观察一组试点用户，再决定是否扩大范围。',
    next: ['alerts', 'rollback'],
  },
  mobile: {
    label: '移动端怎么测？',
    answer: '选取不同宽度的真机，检查键盘遮挡、旋转屏幕和弱网重试。',
    next: ['data'],
  },
  data: {
    label: '怎么准备测试数据？',
    answer: '使用隔离的测试账号和虚构的订单覆盖正常、退款、超时等场景。',
    next: [],
  },
  alerts: {
    label: '关注哪些指标？',
    answer: '对照上个版本的登录失败率、支付成功率和接口耗时。',
    next: ['rollback'],
  },
  rollback: {
    label: '遇到异常怎么办？',
    answer: '先暂停扩大发布范围，保留现场日志，再由负责人按团队预案处置。',
    next: [],
  },
}
export default function FollowUpPrompts() {
  const [path, navigate] = useState(['start'])
  const current = guide[path[path.length - 1]]
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>发布助手</strong>
        <Badge>本地知识库</Badge>
      </div>
      <div role="log" style={{ display: 'grid', gap: 10 }}>
        {path.map((id) => (
          <div key={id} style={panel}>
            {id !== 'start' && <strong style={{ color: 'var(--yuani-primary)' }}>{guide[id].label}</strong>}
            <div>{guide[id].answer}</div>
          </div>
        ))}
      </div>
      {current.next.length ? (
        <Prompts
          items={current.next.map((id) => ({ id, label: guide[id].label }))}
          selectedId=""
          aria-label="继续追问"
          onSelect={(id) => navigate([...path, id])}
        />
      ) : (
        <Badge tone="success">已读完这个主题</Badge>
      )}
      {path.length > 1 && (
        <div style={row}>
          <Button variant="secondary" onClick={() => navigate(path.slice(0, -1))}>
            上一步
          </Button>
          <Button variant="secondary" onClick={() => navigate(['start'])}>
            回到开头
          </Button>
        </div>
      )}
    </Card>
  )
}
