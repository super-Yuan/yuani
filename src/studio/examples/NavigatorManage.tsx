import { useState } from 'react'
import { PageNavigator } from '../../lib/Primitives.tsx'

const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', alignContent: 'start', gap: 14 }

const pages = [
  { id: 'staff', title: '员工名录' },
  { id: 'plan', title: '项目进度' },
  { id: 'review', title: '阶段复盘' },
]
export default function NavigatorManage() {
  const [items, setItems] = useState(pages)
  const [activeId, open] = useState(pages[0].id)
  const [serial, nextId] = useState(1)
  function addPage() {
    const id = 'new-' + serial
    setItems([...items, { id, title: '新页面 ' + serial }])
    nextId(serial + 1)
    open(id)
  }
  function rename(id: string, title: string) {
    setItems(items.map((p) => (p.id === id ? { ...p, title } : p)))
  }
  function move(id: string, to: number) {
    const next = items.slice()
    const [item] = next.splice(
      next.findIndex((p) => p.id === id),
      1,
    )
    next.splice(to, 0, item)
    setItems(next)
  }
  function removePage(id: string) {
    const next = items.filter((p) => p.id !== id)
    if (!next.length) return
    setItems(next)
    if (id === activeId) open(next[0].id)
  }
  return (
    <div style={frame}>
      <PageNavigator
        items={items}
        activeId={activeId}
        onSelect={open}
        onAdd={addPage}
        onRename={rename}
        onMove={move}
        onRemove={removePage}
      />
      <span role="status">{items.map((item) => item.title).join(' · ')}</span>
    </div>
  )
}
