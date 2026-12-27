import { useState } from 'react'
import { Card, KnowledgeSearch, Badge } from '../../lib/Primitives.tsx'
const articles = [
  {
    id: 'KB-106',
    title: '乘车人信息',
    category: '车票',
    content: '证件更新后改签，请留意换证时间与实名验证结果。',
  },
  {
    id: 'KB-204',
    title: '改签时间限制',
    category: '车票',
    content: '发车前两小时可自助改签。临近发车请联系车站服务台。',
  },
  {
    id: 'KB-207',
    title: '改签后的报销凭证',
    category: '票据',
    content: '以最后一次乘车时间为准，行程结束后可重新开具。',
  },
  {
    id: 'KB-330',
    title: '订单退款进度',
    category: '支付',
    content: '原路退回，到账时间取决于支付渠道。',
  },
]
export default function KnowledgeDesk() {
  const [id, select] = useState('KB-204')
  const [text, edit] = useState('改签')
  const active = articles.find((item) => item.id === id)!
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <KnowledgeSearch
        items={articles}
        activeId={id}
        onSelect={select}
        defaultQuery="改签"
        onQueryChange={edit}
        aria-label="客服手册"
      />
      <div style={{ display: 'grid', gap: 8, overflowWrap: 'anywhere' }}>
        <div>
          答复依据　<Badge tone="primary">{active.id}</Badge>
        </div>
        <strong>{active.title}</strong>
        <span>{active.content}</span>
        <small>当前检索词 · {text || '全部资料'}</small>
      </div>
    </Card>
  )
}
