import { useState } from 'react'
import { Check, LayoutGrid, List, Palette } from 'lucide-react'
import { Badge, Button, Card, Segmented } from '../../lib/Primitives.tsx'
const palettes = [
  { title: '橘园', colors: ['#d84229', '#fa842a', '#fed775', '#f8efcd', '#63723c'] },
  { title: '海风', colors: ['#173661', '#2770ac', '#68bbd0', '#a2e0d2', '#e8f5ec'] },
  { title: '晴岚', colors: ['#543961', '#9271b4', '#cea2c9', '#ecc3b1', '#ffe8bc'] },
  { title: '竹影', colors: ['#153f36', '#207962', '#8abe7e', '#cade96', '#ede7b0'] },
]
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
export default function ShelfSegment() {
  const [view, setView] = useState('网格')
  const [filter, setFilter] = useState(false)
  const [saved, save] = useState(['海风', '竹影'])
  const grid = view === '网格'
  const visible = palettes.filter((p) => !filter || saved.includes(p.title))
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <style>{`
   .shelf-entry{display:grid;align-items:center;gap:8px;text-align:start;padding:8px;font:inherit;color:var(--yuani-text);background:var(--yuani-surface);border:1px solid var(--yuani-border);border-radius:12px;cursor:pointer}
   .shelf-entry:hover,.shelf-entry[aria-pressed=true]{border-color:var(--yuani-primary);background:var(--yuani-primary-soft)}
   .shelf-entry:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:2px}
   @media(prefers-reduced-motion:no-preference){
    .shelf-entry{transition:border-color .24s, background-color .24s,scale .22s;animation:shelf-appear var(--yuani-duration-slow) var(--yuani-ease-out) backwards}
    .shelf-entry:active{scale:.98}
    .shelf-entry svg{animation:shelf-check var(--yuani-duration-slow) var(--yuani-ease-out)}
    @keyframes shelf-appear{from{opacity:0;translate:0 6px}}
    @keyframes shelf-check{from{opacity:0;scale:.6}60%{scale:1.15}}
   }
  `}</style>
      <div style={row}>
        <Palette aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>灵感收藏</strong>
        <Badge tone="primary">已收藏 {saved.length} 组</Badge>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Segmented
          aria-label="显示方式"
          options={[
            { value: '网格', label: '网格', icon: <LayoutGrid size={15} /> },
            { value: '列表', label: '列表', icon: <List size={15} /> },
          ]}
          value={view}
          onChange={setView}
        />
        <Button
          variant={filter ? 'primary' : 'secondary'}
          aria-pressed={filter}
          onClick={() => setFilter(!filter)}
          style={{ fontSize: 13, paddingInline: 8 }}
        >
          仅收藏
        </Button>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: grid ? 'repeat(2,minmax(0,1fr))' : 'minmax(0,1fr)',
          gap: 12,
        }}
      >
        {visible.map(({ title, colors }, i) => {
          const selected = saved.includes(title)
          return (
            <button
              className="shelf-entry"
              key={view + title}
              type="button"
              aria-pressed={selected}
              onClick={() => save(selected ? saved.filter((n) => n !== title) : [...saved, title])}
              style={{
                animationDelay: i * 40 + 'ms',
                gridTemplateColumns: grid ? 'minmax(0,1fr)' : 'minmax(0,1fr) 76px',
              }}
            >
              <span
                style={{ height: grid ? 60 : 36, display: 'flex', borderRadius: 7, overflow: 'hidden' }}
                aria-hidden
              >
                {colors.map((color) => (
                  <span key={color} style={{ flex: 1, backgroundColor: color }} />
                ))}
              </span>
              <span style={{ ...row, justifyContent: 'space-between', paddingInline: 4, fontSize: 13 }}>
                {title}
                {selected && <Check aria-hidden size={16} color="var(--yuani-primary)" />}
              </span>
            </button>
          )
        })}
      </div>
      <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        {visible.length ? '点选配色可收藏或取消收藏。' : '暂时没有收藏，请关闭筛选后选一组配色。'}
      </span>
    </Card>
  )
}
