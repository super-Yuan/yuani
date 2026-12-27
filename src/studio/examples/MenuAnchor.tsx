import { useId, useRef, useState } from 'react'
import { Coffee, Heart } from 'lucide-react'
import { Anchor, Button, Card } from '../../lib/Primitives.tsx'
const beans = [
  {
    label: '花果',
    note: '清亮 · 浅焙',
    items: [
      ['晨露', '栀子花、青提', '#30888c', '#c7e9d4'],
      ['夏日邮差', '白桃、柚子', '#cf6550', '#ffe3ce'],
    ],
  },
  {
    label: '坚果',
    note: '醇厚 · 中焙',
    items: [
      ['枫糖路', '榛果、蜂蜜', '#9e5d28', '#ffdc9e'],
      ['林中小屋', '核桃、琥珀糖', '#86604c', '#f0dcc6'],
    ],
  },
  {
    label: '可可',
    note: '浓郁 · 深焙',
    items: [
      ['夜航', '黑巧、焦糖', '#35477e', '#c8dafb'],
      ['雾色', '可可、奶油', '#7c5170', '#efd1e8'],
    ],
  },
]
const row = { display: 'flex', alignItems: 'center', gap: 10 } as const
export default function MenuAnchor() {
  const id = useId(),
    ref = useRef<HTMLDivElement>(null)
  const items = beans.map(({ label }, i) => ({ label, id: id + i }))
  const [saved, setSaved] = useState<string[]>([])
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 12 }}>
      <style>{`
 .bean-list:focus-visible,.bean-list>div:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:-2px;border-radius:8px}
 @media(prefers-reduced-motion:no-preference){
 .bean-list [aria-pressed=true] svg{animation:bean-save .38s var(--yuani-ease-out)}@keyframes bean-save{35%{scale:1.25;rotate:-8deg}}
 .bean-row>svg{transition:transform .38s var(--yuani-ease-out)}
 .bean-row:hover>svg{transform:translateY(-3px) rotate(-4deg)}
 }
 `}</style>
      <div style={{ ...row, flexWrap: 'wrap' }}>
        <Coffee aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>手冲咖啡</strong>
        <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          收藏 {saved.length} 款
        </span>
      </div>
      <Anchor container={ref} aria-label="咖啡风味" items={items} />
      <div
        ref={ref}
        tabIndex={0}
        className="bean-list"
        role="region"
        aria-label="咖啡豆单"
        style={{
          height: 210,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--yuani-border) transparent',
        }}
      >
        {beans.map(({ note, items: options }, i) => (
          <div
            key={note}
            id={items[i].id}
            style={{
              minHeight: '100%',
              boxSizing: 'border-box',
              display: 'grid',
              gridTemplateColumns: 'minmax(0,1fr)',
              gap: 12,
              alignContent: 'start',
              padding: '6px 8px 16px 4px',
            }}
          >
            <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>{note}</span>
            {options.map(([name, desc, main, light]) => {
              const checked = saved.includes(name)
              return (
                <div className="bean-row" key={name} style={row}>
                  <svg viewBox="0 0 56 62" width="54" height="62" style={{ flex: 'none' }} aria-hidden>
                    <rect width="56" height="62" rx="9" fill={light} />
                    <path d="M12 9H43L42 16 46 53H9L13 16Z" fill={main} />
                    <path fill="#fff" fillOpacity=".28" d="M12 11H43V13H12ZM42 16 46 53 40 50Z" />
                    <path fill="#fff7e1" d="M16 24H39V45H16Z" />
                    <ellipse cx="28" cy="32" rx="3.6" ry="5.6" transform="rotate(30 28 32)" fill={main} />
                    <path d="M30 28Q27 30 28 32T26 36" stroke="#fff7e1" fill="none" />
                    <path stroke={main} d="M21 41h13" />
                  </svg>
                  <div style={{ flex: 1, minWidth: 0, display: 'grid', gap: 4 }}>
                    <strong>{name}</strong>
                    <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>{desc}</span>
                  </div>
                  <Button
                    variant="secondary"
                    aria-pressed={checked}
                    aria-label={(checked ? '取消收藏' : '收藏') + name}
                    onClick={() =>
                      setSaved(checked ? saved.filter((bean) => bean !== name) : [...saved, name])
                    }
                    style={{
                      width: 36,
                      flex: 'none',
                      padding: 0,
                      color: checked ? 'var(--yuani-danger-text)' : 'var(--yuani-muted)',
                      borderColor: 'var(--yuani-border)',
                    }}
                  >
                    <Heart size={16} fill={checked ? 'currentColor' : 'none'} aria-hidden />
                  </Button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </Card>
  )
}
