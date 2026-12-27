import { useEffect, useState } from 'react'
import { ChartNoAxesColumn, LoaderCircle, Send, Undo2 } from 'lucide-react'
import { Badge, Button, Card } from '../../lib/Primitives.tsx'

const summary = [
  ['有效反馈', 186],
  ['改进建议', 24],
  ['已采纳', 9],
] as const
const phases = {
  draft: { status: '草稿', tone: 'neutral', caption: '仅自己可见', action: '发布周报', icon: Send },
  sending: {
    status: '发布中',
    tone: 'primary',
    caption: '正在同步…',
    action: '正在发布',
    icon: LoaderCircle,
  },
  sent: { status: '已发布', tone: 'success', caption: '团队成员可见', action: '撤回发布', icon: Undo2 },
} as const

export default function PublishReport() {
  const [phase, setPhase] = useState<keyof typeof phases>('draft')
  const { status, tone, caption, action, icon: Icon } = phases[phase]
  const busy = phase === 'sending'
  const sent = phase === 'sent'

  useEffect(() => {
    if (!busy) return
    // 用定时器模拟团队空间的发布请求。
    const timer = window.setTimeout(() => setPhase('sent'), 1600)
    return () => window.clearTimeout(timer)
  }, [busy])

  return (
    <Card className="report-example">
      <style>{`
        .report-example { width: 100%; display: grid; gap: var(--yuani-space-5); }
        .report-example .report-row { display: flex; align-items: center; flex-wrap: wrap; gap: var(--yuani-space-2); }
        .report-example .report-icon { box-sizing: content-box; padding: 8px; background: var(--yuani-primary-soft);
          color: var(--yuani-primary); border-radius: var(--yuani-radius-md); }
        .report-example small { font-size: var(--yuani-text-sm); color: var(--yuani-muted); }
        .report-example dl { display: grid; grid-template-columns: repeat(3, 1fr); margin: 0;
          border-bottom: 1px solid var(--yuani-border); padding-bottom: var(--yuani-space-5); }
        .report-example dt { color: var(--yuani-muted); font-size: var(--yuani-text-xs); }
        .report-example dd { font: inherit; font-size: var(--yuani-text-xl); font-weight: 650; margin: 4px 0 0; }
        @media (prefers-reduced-motion: no-preference) {
          .report-example [aria-busy="true"] svg { animation: report-spin 800ms linear infinite; }
          @keyframes report-spin { to { transform: rotate(360deg); } }
        }
      `}</style>
      <div className="report-row">
        <ChartNoAxesColumn className="report-icon" size={22} aria-hidden />
        <div style={{ flex: '1 0 auto' }}>
          <strong style={{ fontSize: 'var(--yuani-text-lg)' }}>产品体验周报</strong>
          <div>
            <small>设计团队 · 第 24 期</small>
          </div>
        </div>
        <Badge role="status" tone={tone}>
          {status}
        </Badge>
      </div>
      <dl>
        {summary.map(([label, count]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
      <div className="report-row" style={{ justifyContent: 'space-between' }}>
        <small>{caption}</small>
        <Button
          variant={sent ? 'secondary' : 'primary'}
          disabled={busy}
          aria-busy={busy}
          onClick={() => setPhase(sent ? 'draft' : 'sending')}
        >
          <Icon size={16} aria-hidden />
          {action}
        </Button>
      </div>
    </Card>
  )
}
