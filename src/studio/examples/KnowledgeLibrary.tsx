import { useState } from 'react'
import { Card, KnowledgeSearch, Citation, Button } from '../../lib/Primitives.tsx'
const sources = [
  {
    id: 'A-07',
    title: '访客须知',
    category: '主馆',
    content: '一层服务台提供导览器。闭馆前半小时停止入场。',
    quote: '一层服务台',
  },
  {
    id: 'B-09',
    title: '访客须知',
    category: '分馆',
    content: '出示电子预约码入场。大件行李请在入口寄存。',
    quote: '电子预约码',
  },
]
export default function KnowledgeLibrary() {
  const [empty, setEmpty] = useState(false)
  const [locked, lock] = useState(false)
  const [id, pick] = useState(sources[0].id)
  const article = sources.find((t) => t.id === id)!
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button variant="secondary" disabled={locked} onClick={() => setEmpty(!empty)}>
          {empty ? '切回访客资料库' : '切换到空资料库'}
        </Button>
        <Button variant="secondary" onClick={() => lock(!locked)}>
          {locked ? '解锁检索' : '锁定检索'}
        </Button>
      </div>
      <KnowledgeSearch
        items={empty ? [] : sources}
        disabled={locked}
        activeId={empty ? '' : id}
        onSelect={pick}
      />
      {!empty && (
        <Citation
          title={article.category + ' · ' + article.id}
          content={article.content}
          quote={article.quote}
          disabled={locked}
        />
      )}
    </Card>
  )
}
