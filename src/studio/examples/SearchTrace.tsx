import { useState } from 'react'
import { Search } from 'lucide-react'
import { AgentSteps, Button, Card, Input, Typography, type AgentStep } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 464,
  minWidth: 0,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
}
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 'var(--yuani-text-sm)', color: 'var(--yuani-muted)', lineHeight: 1.65 }
const articles = [
  { title: '会议室预约', body: '预约会议室后，可在活动开始前取消预约。' },
  { title: '访客通行', body: '访客预约需填写到访时间并通知接待人。' },
  { title: '临时工位', body: '可在办公地图选择工位，并查看可用时段。' },
]
export default function SearchTrace() {
  const [draft, type] = useState('预约')
  const [term, search] = useState('预约')
  const [step, view] = useState('cite')
  const matches = articles.filter((article) => article.body.includes(term) || article.title.includes(term))
  const events: AgentStep[] = [
    { id: 'read', title: '读取检索词', status: 'done', meta: term.length + ' 字' },
    {
      id: 'hit',
      title: '搜索帮助文档',
      status: 'done',
      meta: matches.length + ' / ' + articles.length + ' 篇',
    },
    {
      id: 'cite',
      title: '提取引用',
      status: matches.length ? 'done' : 'pending',
      meta: matches.length + ' 条',
    },
  ]
  return (
    <Card style={frame}>
      <strong>办公助手 · 本地资料库</strong>
      <form
        style={row}
        onSubmit={(e) => {
          e.preventDefault()
          if (!draft.trim()) return
          search(draft.trim())
          view('cite')
        }}
      >
        <Input
          aria-label="帮助文档关键词"
          placeholder="试试预约、访客或工位"
          style={{ flex: '1 1 124px', minWidth: 0 }}
          value={draft}
          maxLength={40}
          onChange={(e) => type(e.currentTarget.value)}
        />
        <Button type="submit" disabled={!draft.trim()}>
          <Search size={15} aria-hidden />
          检索
        </Button>
      </form>
      <AgentSteps items={events} selectedId={step} onSelect={view} />
      <div
        aria-live="polite"
        style={{
          ...frame,
          padding: 14,
          borderRadius: 'var(--yuani-radius-md)',
          background: 'var(--yuani-canvas)',
          overflowWrap: 'anywhere',
        }}
      >
        {step === 'read' ? (
          <span style={muted}>在标题与正文中查找「{term}」</span>
        ) : !matches.length ? (
          <span style={muted}>没有找到「{term}」。试试“预约”或“工位”。</span>
        ) : (
          matches.map((article, i) => (
            <div key={article.title} style={{ display: 'grid', gap: 6 }}>
              <strong style={muted}>
                [{i + 1}] {article.title}
              </strong>
              {step === 'cite' && <Typography mode="highlight" hideSearch query={term} text={article.body} />}
            </div>
          ))
        )}
      </div>
    </Card>
  )
}
