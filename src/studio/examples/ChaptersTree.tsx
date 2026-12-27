import { useState } from 'react'
import { BookOpen, RotateCcw, Waves, Trees } from 'lucide-react'
import { Card, Tree, Button, type TreeNode } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const chapters: TreeNode[] = [
  {
    value: 'water',
    label: '河畔',
    icon: <Waves size={16} color="#277491" />,
    children: [
      { value: 'boat', label: '纸船' },
      { value: 'cloud', label: '云影' },
    ],
  },
  {
    value: 'fields',
    label: '山野',
    icon: <Trees size={16} color="#328361" />,
    children: [{ value: 'light', label: '星星灯' }],
  },
]
function parent(items: readonly TreeNode[], id: string, volume = '卷外'): string | undefined {
  for (const item of items) {
    if (item.value === id) return volume
    if (item.children) {
      const found = parent(item.children, id, item.label)
      if (found) return found
    }
  }
}
export default function ChaptersTree() {
  const [items, revise] = useState(chapters)
  const [expanded, open] = useState(['water', 'fields'])
  const volume = parent(items, 'boat')
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 @keyframes book-sail{from{opacity:.1;transform:translate(-25px,5px) rotate(-10deg)}}
 .book-paper-boat{transform-origin:center;transform-box:fill-box;animation:book-sail .55s var(--yuani-ease-out)}
 }`}</style>
      <div style={row}>
        <BookOpen size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>纸船旅行记</strong>
        <span style={muted} role="status">
          纸船 · {volume}
        </span>
      </div>
      <svg aria-hidden viewBox="0 0 400 102" width="100%" style={{ borderRadius: 12, display: 'block' }}>
        <rect width="400" height="102" fill="#f7e5bf" />
        <circle cx="295" cy="34" r="29" fill="#f7995e" />
        <path fill="#7bb092" d="M0 27L97 52L156 28L270 56L400 11V102H0Z" />
        <path fill="#337368" d="M0 9L110 61L204 57L301 63L400 18V102H0Z" />
        {[
          [35, 28],
          [48, 30],
          [69, 47],
          [326, 54],
          [351, 44],
          [371, 30],
          [389, 24],
        ].map(([x, y]) => (
          <path key={x} transform={'translate(' + x + ' ' + y + ')'} d="M-8 2L0-24L8 2Z" fill="#337368" />
        ))}
        <path fill="#52abc2" d="M0 65H400V102H0Z" />
        <path
          fill="none"
          stroke="#f1f5ed"
          strokeWidth="2"
          strokeLinecap="round"
          d="M12 72H111M81 79H141M86 93H113M251 78H327M281 86H375M241 94H258"
        />
        <g transform={'translate(' + (volume === '河畔' ? 145 : volume === '山野' ? 293 : 210) + ' 77)'}>
          <g key={volume} className="book-paper-boat">
            <path d="M-47-25L-23 1H22L46-27L0-16Z" fill="#f9bf7b" />
            <path d="M-26-18L0-49L29-18L0-4Z" fill="#fffefa" />
            <path d="M-2-49L4-6L-8-10Z" fill="#f4d6aa" />
            <path d="M-47-25L-22 1H20L46-27L-10-6Z" fill="#fff2d5" />
            <path d="M-5-7L23-17L-16 0Z" fill="#ffc186" />
          </g>
        </g>
      </svg>
      <Tree
        mode="draggable"
        items={items}
        aria-label="绘本目录"
        onChange={revise}
        expanded={expanded}
        onExpandedChange={open}
      />
      <div style={row}>
        <small style={{ ...muted, flex: '1 1 147px' }}>把纸船拖到山野中央，或移到目录外缘。</small>
        <Button
          variant="secondary"
          onClick={() => {
            revise(chapters)
            open(['water', 'fields'])
          }}
        >
          <RotateCcw size={15} aria-hidden />
          还原目录
        </Button>
      </div>
    </Card>
  )
}
