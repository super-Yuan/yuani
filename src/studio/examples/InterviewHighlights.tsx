import { useState } from 'react'
import { Card, Typography, Input } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 20,
  padding: 22,
  width: '100%',
  maxWidth: 472,
  margin: 'auto',
}
const foot = {
  background: 'var(--yuani-canvas)',
  padding: 14,
  borderRadius: 12,
  fontSize: 13,
  lineHeight: 1.8,
}
export default function InterviewHighlights() {
  const [term, set] = useState('路线')
  const notes = [
    '林悠 · 地图上的路线颜色很清楚。',
    '周芃 · 希望离线也能查询车次。',
    '阿岑 · 我会先收藏路线，再分享给同伴。',
  ]
  const items = notes.filter((s) => s.includes(term.trim()))
  return (
    <Card style={frame}>
      <strong>访谈摘录 · {items.length} 条</strong>
      <Input
        value={term}
        aria-label="检索访谈"
        placeholder="查找访谈原文"
        onChange={(e) => set(e.currentTarget.value)}
      />
      {items.map((text) => (
        <div key={text} style={foot}>
          <Typography mode="highlight" text={text} query={term} hideSearch />
        </div>
      ))}
      {!items.length && <div style={foot}>没有匹配的摘录，请尝试“地图”或“离线”。</div>}
    </Card>
  )
}
