import { useState } from 'react'
import { AiWorkspace, Conversations, Button, Input } from '../../lib/Primitives.tsx'
const cases = [
  {
    id: 'P-221',
    title: '成员导出权限',
    summary: '客户支持 · 待复核',
    ask: '为什么只能查看最近一周的报表？',
    answer: '您的账户为访客。请联系管理员开通历史查询权限。',
  },
  {
    id: 'P-222',
    title: '离线交付',
    summary: '实施团队 · 待复核',
    ask: '没有网络能继续读文件吗？',
    answer: '请在联网时保存离线副本。离线编辑内容需要再次联网后同步。',
  },
  {
    id: 'P-223',
    title: '订阅提醒',
    summary: '消息中心 · 待复核',
    ask: '在哪里停用周报？',
    answer: '通过通知设置关闭每周摘要，历史周报不会被移除。',
  },
]
export default function WorkspaceReview() {
  const [id, select] = useState(cases[0].id)
  const [drafts, save] = useState<Record<string, string>>({})
  const [approved, accept] = useState<Record<string, string>>({})
  const [region, focus] = useState<'main' | 'navigation' | 'aside'>('main')
  const current = cases.find((c) => c.id === id)!
  const text = drafts[id] ?? current.answer
  return (
    <AiWorkspace
      title="服务回复复核"
      navigationLabel="待办"
      mainLabel="回复"
      asideLabel="依据"
      activeRegion={region}
      onRegionChange={focus}
      navigation={
        <Conversations
          searchable={false}
          items={cases.map((c) => ({ ...c, summary: approved[c.id] ? '已确认' : c.summary }))}
          selectedId={id}
          onSelect={(next) => {
            select(next)
            focus('main')
          }}
        />
      }
      main={
        <>
          <strong>{current.ask}</strong>
          <Input
            mode="textarea"
            value={text}
            rows={4}
            aria-label="回复草稿"
            onChange={(v) => save({ ...drafts, [id]: v })}
          />
          <Button variant="secondary" onClick={() => focus('aside')}>
            查看原建议
          </Button>
        </>
      }
      aside={
        <>
          <strong>原建议 · {id}</strong>
          <span>{current.answer}</span>
          <Button
            variant="secondary"
            onClick={() => {
              save({ ...drafts, [id]: current.answer })
              focus('main')
            }}
          >
            恢复原建议
          </Button>
        </>
      }
      footer={
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Button
            disabled={!text.trim() || approved[id] === text}
            onClick={() => accept({ ...approved, [id]: text })}
          >
            确认回复
          </Button>
          <span role="status">
            {approved[id] === text ? '已确认 · ' : ''}
            {Object.keys(approved).length} / {cases.length} 条已复核
          </span>
        </div>
      }
    />
  )
}
