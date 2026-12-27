import { useState } from 'react'
import { Card, ContextPicker, Checkbox } from '../../lib/Primitives.tsx'
export default function ContextOrigins() {
  const [rows, select] = useState(['QA-4'])
  const [ids, choose] = useState(['file', 'QA-4'])
  const [active, preview] = useState('QA-4')
  const records = [
    { id: 'QA-4', title: '处理退款', description: '承诺到账时间需要复核。' },
    { id: 'QA-5', title: '更新地址', description: '地址变更需要重新确认签收人。' },
  ]
  const items = [
    {
      id: 'file',
      source: 'file' as const,
      title: '客服手册',
      sourceName: '值班手册.pdf',
      description: '先核对工单编号，再发起操作。',
    },
    {
      id: 'web',
      source: 'web' as const,
      title: '帮助中心公告',
      sourceName: '站内帮助页',
      description: '节假日退款时间顺延。',
    },
    {
      id: 'db',
      source: 'database' as const,
      title: '待办统计',
      sourceName: '工单库 · 本周',
      description: '退款 12 条，地址变更 4 条。',
    },
    ...records
      .filter((r) => rows.includes(r.id))
      .map((r) => ({ ...r, source: 'selection' as const, sourceName: r.id })),
  ]
  const selected = items.find((item) => item.id === active)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <table aria-label="当前工单" style={{ width: '100%', textAlign: 'left' }}>
        <thead>
          <tr>
            <th>选中</th>
            <th>编号</th>
            <th>任务</th>
          </tr>
        </thead>
        <tbody>
          {records.map((item) => (
            <tr key={item.id}>
              <td>
                <Checkbox
                  aria-label={'引用' + item.id}
                  checked={rows.includes(item.id)}
                  onChange={() => {
                    if (rows.includes(item.id)) {
                      select(rows.filter((id) => id !== item.id))
                      choose(ids.filter((id) => id !== item.id))
                      if (active === item.id) preview('')
                    } else select([...rows, item.id])
                  }}
                />
              </td>
              <td>{item.id}</td>
              <td>{item.title}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ContextPicker items={items} selectedIds={ids} onChange={choose} onPreview={preview} max={4} />
      <div role="status">
        {selected ? selected.title + ' · ' + selected.description : '点击预览查看来源摘要'}
      </div>
    </Card>
  )
}
