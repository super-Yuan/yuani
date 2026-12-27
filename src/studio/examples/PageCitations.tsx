import { useState } from 'react'
import { Card, Sources } from '../../lib/Primitives.tsx'
const docs = [
  {
    id: 'entry',
    title: '入馆指南',
    excerpt: '提前预约',
    page: 4,
    content: '参观须提前预约。入馆时请出示预约码。',
  },
  {
    id: 'arrival',
    title: '开放日须知',
    excerpt: '东门入场',
    page: 8,
    content: '开放日当天请从东门入场，离场时走南门。',
  },
]
export default function PageCitations() {
  const [page, locate] = useState(0)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Sources
        mode="inline"
        text="参观需预约 [1]，开放日请走东门 [2]。"
        items={docs}
        onLocate={(_, n) => locate(n)}
      />
      {page > 0 && (
        <div role="region" aria-label="文档浏览">
          <strong>原文 · 第 {page} 页</strong>
          <p>{docs.find((row) => row.page === page)?.content}</p>
        </div>
      )}
    </Card>
  )
}
