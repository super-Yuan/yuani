import { useRef, useState } from 'react'
import { Palette, Check, ArrowDown } from 'lucide-react'
import { BackTop, Button, Card } from '../../lib/Primitives.tsx'
const colors = [
  ['湖蓝', '#397BA6'],
  ['石青', '#29888A'],
  ['青瓷', '#80C1B4'],
  ['苔绿', '#759454'],
  ['杏黄', '#F6BC52'],
  ['砂橙', '#F18B55'],
  ['蔷薇', '#D95E78'],
  ['藕荷', '#BB80A4'],
  ['浅藤', '#9083CF'],
  ['靛蓝', '#4154A3'],
  ['月白', '#E3EAF2'],
  ['墨色', '#24304E'],
]
export default function PaletteBackTop() {
  const ref = useRef<HTMLDivElement>(null)
  const [current, choose] = useState(0)
  const [name, color] = colors[current]
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
 .palette-roll{container-type:inline-size}
 .palette-roll>div button{display:flex;align-items:center;gap:12px;font-size:13px}
 .palette-roll>div button[aria-pressed=true]{background:var(--yuani-primary-soft);border-color:var(--yuani-primary);color:var(--yuani-primary)}
 @container(max-width:310px){.palette-roll>div button{gap:8px;padding:4px 8px}}
 @media(prefers-reduced-motion:no-preference){
   .palette-roll>div button[aria-pressed=true] svg{animation:sample-choose .35s var(--yuani-ease-out)}
   @keyframes sample-choose{from{scale:.45;opacity:0}}
 }
 `}</style>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Palette size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>色彩样本</strong>
        <span role="status" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <span style={{ width: 14, height: 14, borderRadius: '50%', background: color }} />
          已选{name}
        </span>
      </div>
      <div style={{ position: 'relative' }}>
        <div
          ref={ref}
          tabIndex={0}
          className="palette-roll"
          role="region"
          aria-label="颜色清单"
          style={{
            height: 274,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--yuani-border) transparent',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0,1fr)',
              padding: '3px 8px 60px 3px',
              gap: 10,
            }}
          >
            <div
              style={{
                height: 92,
                borderRadius: 10,
                overflow: 'hidden',
                position: 'relative',
                color: color,
                background: 'color-mix(in srgb,' + color + ' 22%, white)',
              }}
            >
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 400 100"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden
              >
                <path d="M0 70Q90 -14 216 64T400 54V100H0Z" fill="currentColor" opacity=".45" />
                <circle cx="290" cy="50" r="32" fill="white" />
                <path d="M0 76Q146 129 307 42T400 26V100H0Z" fill="currentColor" />
                <path d="M12 100Q152 25 303 91T400 47" stroke="white" opacity=".76" fill="none" />
              </svg>
              <strong
                style={{
                  position: 'absolute',
                  top: 12,
                  left: 12,
                  padding: '4px 8px',
                  fontSize: 13,
                  borderRadius: 6,
                  color: 'var(--yuani-text)',
                  background: 'var(--yuani-surface)',
                }}
              >
                {name} · 海报预览
              </strong>
            </div>
            {colors.map(([label, hex], i) => (
              <Button
                variant="secondary"
                key={hex}
                aria-pressed={i === current}
                aria-label={'选择' + label}
                onClick={() => choose(i)}
                style={{ minHeight: 48, ...(current === i ? {} : { borderColor: 'var(--yuani-border)' }) }}
              >
                <span aria-hidden style={{ width: '21%', height: 28, borderRadius: 6, background: hex }} />
                <strong style={{ marginRight: 'auto' }}>{label}</strong>
                <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{hex}</span>
                <span style={{ display: 'grid', width: 15 }}>
                  {i === current && <Check aria-hidden size={15} />}
                </span>
              </Button>
            ))}
          </div>
        </div>
        <BackTop container={ref} threshold={48} aria-label="回到顶部查看海报" />
      </div>
      <Button
        variant="secondary"
        onClick={() =>
          ref.current?.scrollTo({
            top: ref.current!.scrollHeight,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          })
        }
      >
        <ArrowDown size={16} aria-hidden />
        浏览末尾色卡
      </Button>
    </Card>
  )
}
