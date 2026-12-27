import { useState } from 'react'
import { FileText, Film, Image, PenTool } from 'lucide-react'
import { Card, Checkbox } from '../../lib/Primitives.tsx'

const assets = [
  { name: '品牌标志.svg', mb: 0.3, icon: PenTool, color: 'primary' },
  { name: '首页封面.png', mb: 2.4, icon: Image, color: 'success-text' },
  { name: '动效演示.mp4', mb: 8.6, icon: Film, color: 'chart-3' },
  { name: '视觉规范.pdf', mb: 1.2, icon: FileText, color: 'danger-text' },
]

export default function BatchSelect() {
  const [selected, setSelected] = useState(['品牌标志.svg', '首页封面.png'])
  const all = selected.length === assets.length
  const mixed = selected.length > 0 && !all
  const total = assets.reduce((sum, file) => sum + (selected.includes(file.name) ? file.mb : 0), 0)

  return (
    <Card className="yuani-assets" role="group" aria-label="设计素材" style={{ width: '100%' }}>
      <style>{`
        .yuani-assets label, .yuani-assets > div {
          display: flex; align-items: center; gap: var(--yuani-space-2);
        }
        .yuani-assets label { min-height: 44px; cursor: pointer; }
        .yuani-assets > div {
          justify-content: space-between; flex-wrap: wrap;
          padding-bottom: var(--yuani-space-2); margin-bottom: var(--yuani-space-2);
          border-bottom: 1px solid var(--yuani-border);
        }
        .yuani-assets small {
          margin-left: auto; color: var(--yuani-muted); font-size: var(--yuani-text-xs);
          font-variant-numeric: tabular-nums; white-space: nowrap;
        }
        .yuani-assets > label {
          margin: var(--yuani-space-1) -8px 0; padding: var(--yuani-space-1) var(--yuani-space-2);
          border-radius: var(--yuani-radius-md); box-sizing: border-box; overflow-wrap: anywhere;
        }
        .yuani-assets > label:hover, .yuani-assets > label:focus-within { background: var(--yuani-canvas); }
        .yuani-assets > label:has(:checked) { background: var(--yuani-primary-soft); }
        .yuani-assets svg { flex: none; }
        @media (prefers-reduced-motion: no-preference) {
          .yuani-assets > label { transition: background-color var(--yuani-duration-base); }
        }
      `}</style>
      <div>
        <label>
          <Checkbox
            ref={(el) => {
              if (el) el.indeterminate = mixed
            }}
            checked={all}
            aria-checked={mixed ? 'mixed' : all}
            onChange={(e) => setSelected(e.target.checked ? assets.map((file) => file.name) : [])}
          />
          <strong>全选素材</strong>
        </label>
        <small role="status">
          已选 {selected.length} / {assets.length} · {total.toFixed(1)} MB
        </small>
      </div>
      {assets.map(({ name, mb, icon: Icon, color }) => (
        <label key={name}>
          <Checkbox
            checked={selected.includes(name)}
            onChange={(e) =>
              setSelected(e.target.checked ? [...selected, name] : selected.filter((n) => n !== name))
            }
          />
          <Icon size={17} color={`var(--yuani-${color})`} aria-hidden />
          <span>{name}</span>
          <small>{mb} MB</small>
        </label>
      ))}
    </Card>
  )
}
