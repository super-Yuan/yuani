import { useState } from 'react'
import { Card, KnowledgeSearch, Badge, Button } from '../../lib/Primitives.tsx'
const tickets = [
  { id: 'W-301', title: '更改收货地址', category: '配送', content: '包裹已揽收，请联系承运方确认。' },
  { id: 'W-302', title: '核对发票', category: '财务', content: '开票抬头需要补全。' },
  { id: 'W-303', title: '周末配送', category: '预约', content: '周六 14 点以后有人签收。' },
  { id: 'W-304', title: '指定配送时段', category: '预约', content: '用户申请将周二派送改为周四。' },
  { id: 'W-305', title: '超时未送达', category: '配送', content: '需要追踪最后一次派件记录。' },
  { id: 'W-306', title: '包装改进', category: '回访', content: '建议调整内部填充材料。' },
]
export default function KnowledgeScope() {
  const [applied, apply] = useState({ query: '', ids: [] as string[] })
  const [active, select] = useState('W-303')
  const visible = tickets.filter((t) => !applied.query || applied.ids.includes(t.id))
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <KnowledgeSearch
        items={tickets}
        aria-label="工单检索"
        defaultQuery="配送"
        pageSize={2}
        activeId={active}
        onSelect={select}
        filter={applied.query}
        onFilter={(query, ids) => apply({ query, ids })}
      />
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <strong role="status">待处理 · {visible.length} 条</strong>
        {applied.query && <Badge tone="primary">{applied.query}</Badge>}
        {applied.query && (
          <Button variant="secondary" onClick={() => apply({ query: '', ids: [] })}>
            恢复全部工单
          </Button>
        )}
      </div>
      {visible.map((t) => (
        <div key={t.id} style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <Badge tone={t.id === active ? 'primary' : 'neutral'}>{t.id}</Badge>
          <span style={{ flex: '1 1 120px' }}>{t.title}</span>
          <Button variant="secondary" disabled={t.id === active} onClick={() => select(t.id)}>
            {t.id === active ? '已选中' : '定位工单'}
          </Button>
        </div>
      ))}
    </Card>
  )
}
