import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  ContextPicker,
  MessageActions,
  MessageList,
  Prompts,
  Sender,
  StreamText,
  Think,
  TokenUsage,
} from '../../lib/Primitives.tsx'

const docs = [
  { id: 'guide', title: '报表指南', description: '在数据中心选择月份，点击「导出月报」。', tokens: 306 },
  { id: 'access', title: '成员权限', description: '访客需向项目管理员申请导出权限。', tokens: 184 },
  { id: 'history', title: '下载历史', description: '在导出记录中可重新下载最近七天的文件。', tokens: 245 },
]
const presets = [
  { id: 'export', label: '如何导出月报？' },
  { id: 'guest', label: '访客可以导出吗？' },
]
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--yuani-space-2)' } as const
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--yuani-space-3)',
  margin: 'auto',
  maxWidth: 660,
  width: '100%',
} as const
type Turn = { question: string; answer: string; context: string }
export default function ChatComposer() {
  const [ids, pick] = useState(['guide', 'access'])
  const [draft, edit] = useState(presets[0].label)
  const [turns, save] = useState<Turn[]>([])
  const [pending, run] = useState<Turn>()
  const [shown, show] = useState(0)
  const [vote, rate] = useState<'up' | 'down' | null>(null)
  const [panel, select] = useState<'context' | 'usage' | 'none'>('context')
  const chosen = docs.filter((d) => ids.includes(d.id))
  const last = turns[turns.length - 1]
  // This local example reads only selected documents. Replace the interval with your stream.
  function send(question: string) {
    if (pending) return
    const matches = chosen.filter((d) =>
      Array.from(question).some((c, i) => i > 0 && d.description.includes(question[i - 1] + c)),
    )
    const records = matches.length ? matches : chosen
    show(0)
    rate(null)
    edit('')
    select('none')
    run({
      question,
      context: records.map((d) => d.title).join('、') || '未选择资料',
      answer:
        records.map((d) => d.description).join(' ') || '请先在「选择资料」中勾选可供参考的文档，再重试。',
    })
  }
  useEffect(() => {
    if (!pending) return
    let n = 0
    const timer = window.setInterval(() => {
      n += 2
      show(n)
      if (n >= pending.answer.length) {
        window.clearInterval(timer)
        save((old) => [...old, pending].slice(-10))
        run(undefined)
      }
    }, 80)
    return () => window.clearInterval(timer)
  }, [pending])
  function stop() {
    if (!pending) return
    save((old) => [...old, { ...pending, answer: pending.answer.slice(0, shown) + '（已停止）' }].slice(-10))
    run(undefined)
  }
  const messages = turns.flatMap((t, i) => [
    { id: 'q' + i, role: 'user' as const, content: t.question, copyable: false },
    { id: 'a' + i, role: 'assistant' as const, content: t.answer, copyable: false, format: 'text' as const },
  ])
  const current = pending ?? last
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>资料助手</strong>
        <Badge tone="primary">本地检索</Badge>
        <Button
          disabled={!turns.length || !!pending}
          variant="secondary"
          onClick={() => {
            save([])
            rate(null)
          }}
        >
          清空对话
        </Button>
      </div>
      {!!messages.length && <MessageList height={235} items={messages} />}
      {current && (
        <Think
          title={pending ? '正在整理回复' : '本轮参考资料'}
          status={pending ? 'running' : 'done'}
          summary={current.context}
        />
      )}
      {pending && (
        <div
          style={{
            ...frame,
            padding: 'var(--yuani-space-3)',
            background: 'var(--yuani-canvas)',
            borderRadius: 'var(--yuani-radius-md)',
          }}
        >
          <strong>{pending.question}</strong>
          <StreamText content={pending.answer.slice(0, shown)} streaming speed={0} />
        </div>
      )}
      {!pending && last && (
        <MessageActions
          content={last.answer}
          feedback={vote}
          onFeedback={rate}
          copyable
          items={[{ id: 'edit', label: '修改后再问' }]}
          onAction={() => edit(last.question)}
          onRetry={() => send(last.question)}
        />
      )}
      <div style={row}>
        <Button
          variant="secondary"
          aria-pressed={panel === 'context'}
          disabled={!!pending}
          onClick={() => select(panel === 'context' ? 'none' : 'context')}
        >
          选择资料 · {ids.length}
        </Button>
        <Button
          variant="secondary"
          aria-pressed={panel === 'usage'}
          onClick={() => select(panel === 'usage' ? 'none' : 'usage')}
        >
          上下文用量
        </Button>
      </div>
      {panel === 'context' && (
        <ContextPicker items={docs} selectedIds={ids} onChange={pick} searchable={false} maxTokens={800} />
      )}
      {panel === 'usage' && (
        <TokenUsage
          used={chosen.reduce((n, d) => n + d.tokens, 0)}
          limit={800}
          actionLabel="调整资料"
          onAction={() => select('context')}
          disabled={!!pending}
        />
      )}
      <Prompts
        items={presets}
        disabled={!!pending}
        onSelect={(id) => edit(presets.find((p) => p.id === id)!.label)}
      />
      <Sender
        value={draft}
        onValueChange={edit}
        caption="仅使用勾选资料 · 用量为示例值"
        onSend={send}
        busy={!!pending}
        onStop={stop}
      />
    </Card>
  )
}
