import { useState } from 'react'
import { PageNavigator, Button } from '../../lib/Primitives.tsx'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const pages = [
  { id: 'staff', title: '员工名录' },
  { id: 'plan', title: '项目进度' },
  { id: 'review', title: '阶段复盘' },
]
export default function NavigatorPermissions() {
  const [items, setItems] = useState(pages)
  const [activeId, open] = useState(pages[0].id)
  const [canSort, allow] = useState(false)
  function move(id: string, to: number) {
    const next = items.slice()
    const [item] = next.splice(
      next.findIndex((p) => p.id === id),
      1,
    )
    next.splice(to, 0, item)
    setItems(next)
  }
  return (
    <div style={frame}>
      <div style={row}>
        <Button variant="secondary" onClick={() => allow(!canSort)}>
          {canSort ? '切换为浏览者' : '允许调整顺序'}
        </Button>
        <span role="status">{canSort ? '可浏览与排序' : '仅浏览'}</span>
      </div>
      <PageNavigator items={items} activeId={activeId} onSelect={open} onMove={canSort ? move : undefined} />
    </div>
  )
}
