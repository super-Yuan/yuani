import { useState } from 'react'
import { ArrowUp, ChevronRight, FileText, Folder, HardDrive, House } from 'lucide-react'
import { Breadcrumb, Button, Card } from '../../lib/Primitives.tsx'

type Entry = { label: string; children?: Entry[]; size?: string }
const drive: Entry = {
  label: '空间',
  children: [
    {
      label: '品牌',
      children: [
        {
          label: '发布会',
          children: [
            { label: '主持提纲.md', size: '12 KB' },
            { label: '流程表.pdf', size: '320 KB' },
          ],
        },
        { label: '品牌手册.pdf', size: '4.8 MB' },
      ],
    },
    { label: '团队排期.csv', size: '28 KB' },
  ],
}

export default function FolderBreadcrumb() {
  const [path, go] = useState([drive, drive.children![0]])
  const current = path[path.length - 1]
  const back = (value: string) => go(path.slice(0, Number(value) + 1))
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
   .drive-entry{display:flex;align-items:center;gap:12px;padding:14px 12px;border:1px solid var(--yuani-border);border-radius:10px;text-align:start;color:inherit;background:var(--yuani-surface);font:inherit;cursor:pointer}
   .drive-entry:hover{background:var(--yuani-canvas)}
   .drive-entry:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:2px}
   @media(prefers-reduced-motion:no-preference){
     .drive-list{animation:drive-in .32s var(--yuani-ease-out)}
     .drive-entry{transition:background-color .18s,scale .2s var(--yuani-ease-out)}
     .drive-entry:active{scale:.98}
     .drive-entry svg:last-child{transition:translate .25s var(--yuani-ease-out)}
     .drive-entry:hover svg:last-child{translate:3px 0}
     @keyframes drive-in{from{opacity:.3;translate:0 4px}}
   }
  `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <HardDrive size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>资料目录</strong>
        <Button variant="secondary" disabled={path.length === 1} onClick={() => go(path.slice(0, -1))}>
          <ArrowUp size={14} aria-hidden />
          上一级
        </Button>
      </div>
      <Breadcrumb
        aria-label="当前路径"
        items={path.map(({ label }, i) => ({
          value: String(i),
          label,
          icon: i === 0 ? <House /> : undefined,
        }))}
        onChange={back}
      />
      <div
        key={current.label}
        className="drive-list"
        style={{ display: 'grid', gap: 10, gridTemplateColumns: 'minmax(0,1fr)' }}
      >
        {current.children ? (
          current.children.map((node) => (
            <button
              key={node.label}
              type="button"
              className="drive-entry"
              onClick={() => go([...path, node])}
            >
              {node.children ? (
                <Folder size={20} color="var(--yuani-primary)" fill="var(--yuani-primary-soft)" aria-hidden />
              ) : (
                <FileText size={19} color="var(--yuani-muted)" aria-hidden />
              )}
              <span style={{ marginRight: 'auto' }}>{node.label}</span>
              <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>
                {node.children ? node.children.length + ' 项' : node.size}
              </span>
              <ChevronRight size={15} color="var(--yuani-muted)" aria-hidden />
            </button>
          ))
        ) : (
          <div
            style={{
              background: 'var(--yuani-canvas)',
              borderRadius: 10,
              display: 'grid',
              gap: 6,
              padding: 18,
              justifyItems: 'center',
            }}
          >
            <FileText size={24} color="var(--yuani-primary)" aria-hidden />
            <strong>{current.label}</strong>
            <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>{current.size}</span>
          </div>
        )}
      </div>
    </Card>
  )
}
