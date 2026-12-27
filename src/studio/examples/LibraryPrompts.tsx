import { useState } from 'react'
import { Badge, Button, Card, Input, Prompts, Sender } from '../../lib/Primitives.tsx'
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
const library = [
  {
    id: 'copy',
    label: '海报文案',
    description: '为春季读书会写一段海报文案，面向大学生，限 60 字。',
    icon: 'write' as const,
  },
  {
    id: 'ideas',
    label: '活动策划',
    description: '为周末亲子活动想三个主题，列出适合的年龄段和场地。',
    icon: 'sparkles' as const,
  },
  {
    id: 'review',
    label: '活动复盘',
    description: '按参与人数、现场反馈和后续改进整理活动复盘。',
    icon: 'chart' as const,
  },
]
export default function LibraryPrompts() {
  const [word, search] = useState('')
  const [draft, edit] = useState(library[0].description)
  const [tasks, update] = useState<string[]>([])
  const matches = library.filter((item) => (item.label + item.description).includes(word.trim()))
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>运营提示词库</strong>
        <Badge tone="primary">本地任务 · {tasks.length}</Badge>
      </div>
      <Input
        aria-label="搜索模板"
        placeholder="搜索模板或正文…"
        value={word}
        onChange={(e) => search(e.currentTarget.value)}
      />
      {matches.length ? (
        <Prompts
          items={matches}
          selectedId={matches.find((item) => item.description === draft)?.id ?? ''}
          onSelect={(id) => edit(library.find((item) => item.id === id)!.description)}
        />
      ) : (
        <Button variant="secondary" onClick={() => search('')}>
          没有匹配模板，清空搜索
        </Button>
      )}
      <Sender
        value={draft}
        onValueChange={edit}
        onSend={(text) => update([text, ...tasks])}
        maxLength={300}
        sendLabel="加入清单"
        placeholder="选一个模板，或直接输入指令…"
      />
      {!!tasks.length && (
        <div style={{ ...panel, display: 'grid', gap: 10 }} role="log">
          {tasks.map((text, index) => (
            <div key={index} style={row}>
              <span style={{ flex: '1 1 150px', whiteSpace: 'pre-wrap' }}>{text}</span>
              <Button
                variant="secondary"
                aria-label={'移除任务 ' + (index + 1)}
                onClick={() => update(tasks.filter((_, i) => i !== index))}
              >
                移除
              </Button>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
