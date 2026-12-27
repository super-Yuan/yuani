import { useState } from 'react'
import { Archive, RotateCcw, Mic, Headphones, Camera, Image } from 'lucide-react'
import { Card, Tree, Button, Progress, type TreeNode } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const inbox: TreeNode[] = [
  { value: 'audio', label: '录音', icon: <Mic size={16} color="#3673bc" />, children: [] },
  { value: 'sea', label: '海浪', icon: <Headphones size={16} /> },
  {
    value: 'photo',
    label: '照片',
    icon: <Camera size={16} color="#298571" />,
    children: [{ value: 'shell', label: '贝壳', icon: <Image size={16} /> }],
  },
  { value: 'dune', label: '沙丘', icon: <Image size={16} /> },
]
export default function ArchiveTree() {
  const [items, file] = useState(inbox)
  const [expanded, open] = useState(['photo'])
  const done = 3 - items.filter((item) => !item.children).length
  return (
    <Card style={stack}>
      <div style={row}>
        <Archive size={18} aria-hidden color="var(--yuani-primary)" />
        <strong>海岛采风 · 原始素材</strong>
      </div>
      <div style={{ ...stack, padding: 16, gap: 12, borderRadius: 12, background: 'var(--yuani-canvas)' }}>
        <div style={{ ...row, gap: 16 }}>
          <svg aria-hidden width={66} height={51} viewBox="0 0 78 62">
            <path fill="#608edc" d="M2 10Q2 4 8 4H29L36 10H69Q76 10 76 17V53H2Z" />
            {[0, 1, 2].map((i) => (
              <g
                key={i}
                style={{
                  transform: done > i ? 'translateY(1px)' : 'translateY(19px)',
                  opacity: done > i ? 1 : 0,
                }}
                className="archive-paper"
              >
                <g transform={'rotate(' + (i - 1) * 12 + ' 38 36)'}>
                  <rect
                    x="16"
                    y={10 + i * 4}
                    width={46}
                    height={31}
                    rx={3}
                    fill={['#ffcb7e', '#82e0c3', '#fcfdfd'][i]}
                  />
                </g>
              </g>
            ))}
            <path fill="#366cd3" d="M3 26H76L72 54Q71 59 65 59H13Q7 59 6 54Z" />
            <path d="M31 37H48" stroke="#e8f5ff" strokeWidth={4} strokeLinecap="round" />
          </svg>
          <strong style={{ fontSize: 16 }} role="status">
            {done === 3 ? '归档完成' : '已归档 ' + done + ' / 3'}
          </strong>
        </div>
        <Progress aria-label="素材归档进度" value={(done / 3) * 100} />
      </div>
      <style>{`@media(prefers-reduced-motion:no-preference){.archive-paper{transition:transform .48s cubic-bezier(.15,.8,.3,1.22),opacity .22s}}`}</style>
      <Tree
        mode="draggable"
        aria-label="灵感归档"
        items={items}
        onChange={file}
        expanded={expanded}
        onExpandedChange={open}
      />
      <div style={row}>
        <span style={{ ...muted, flex: '1 1 145px' }}>拖入目录即可归档，空目录也能接收。</span>
        <Button
          variant="secondary"
          onClick={() => {
            file(inbox)
            open(['photo'])
          }}
        >
          <RotateCcw size={15} aria-hidden />
          恢复归档
        </Button>
      </div>
    </Card>
  )
}
