import { useState } from 'react'
import { Clapperboard, Aperture, AudioLines, LockKeyhole, ChevronsDownUp, ChevronsUpDown } from 'lucide-react'
import { Card, Tree, Button, type TreeNode } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

function person(label: string, bg: string): TreeNode {
  return {
    value: label,
    label,
    icon: (
      <span
        style={{
          width: 23,
          height: 23,
          borderRadius: '50%',
          background: bg,
          color: '#283545',
          fontSize: 12,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {label.slice(-1)}
      </span>
    ),
  }
}
const teams: TreeNode[] = [
  { value: 'lead', label: '导演 · 阿川', disabled: true, icon: <LockKeyhole size={15} /> },
  {
    value: 'camera',
    label: '摄影组',
    icon: <Aperture size={17} />,
    children: [person('小乔', '#fcd6bf'), person('安禾', '#c2e5de')],
  },
  { value: 'sound', label: '声音组', icon: <AudioLines size={17} />, children: [person('苏远', '#d9d2f2')] },
]
export default function CastTree() {
  const [items, assign] = useState(teams)
  const [open, show] = useState(['camera', 'sound'])
  const [camera, sound] = ['camera', 'sound'].map((group) => {
    function count(rows: readonly TreeNode[]): number {
      for (const node of rows)
        if (node.value === group) return node.children?.filter((child) => !child.children).length ?? 0
      for (const node of rows)
        if (node.children) {
          const n = count(node.children)
          if (n >= 0) return n
        }
      return -1
    }
    return count(items)
  })
  const pool = 3 - camera - sound
  return (
    <Card style={stack}>
      <div style={row}>
        <Clapperboard size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>外景拍摄 · 剧组分工</strong>
        <Button variant="secondary" onClick={() => show(open.length ? [] : ['camera', 'sound'])}>
          {open.length ? <ChevronsDownUp size={15} aria-hidden /> : <ChevronsUpDown size={15} aria-hidden />}
          {open.length ? '全部收起' : '全部展开'}
        </Button>
      </div>
      <div style={{ ...stack, gap: 10, padding: 14, background: 'var(--yuani-canvas)', borderRadius: 12 }}>
        <div style={row} role="status">
          <span style={{ color: '#2264a4' }}>摄影 {camera}</span>
          <span style={{ color: '#63529b' }}>声音 {sound}</span>
          <span style={muted}>待分配 {pool}</span>
        </div>
        <style>{`@media(prefers-reduced-motion:no-preference){.cast-fill{transition:width .44s var(--yuani-ease-out)}}`}</style>
        <div
          aria-hidden
          style={{ display: 'flex', height: 8, overflow: 'hidden', borderRadius: 8, background: '#dce1ec' }}
        >
          <span className="cast-fill" style={{ width: (camera * 100) / 3 + '%', background: '#5087d2' }} />
          <span className="cast-fill" style={{ width: (sound * 100) / 3 + '%', background: '#9881d5' }} />
        </div>
      </div>
      <Tree
        mode="draggable"
        aria-label="剧组分工"
        items={items}
        onChange={assign}
        expanded={open}
        onExpandedChange={show}
      />
      <small style={muted}>导演已锁定。把成员移到另一组，或提升到顶层等待分配。</small>
    </Card>
  )
}
