import { useRef, useState } from 'react'
import { Palette, Check, RotateCcw } from 'lucide-react'
import { Button, Card, Segmented, List } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const colors = Array.from({ length: 720 }, (_, i) => {
  const hue = (i * 137 + 12) % 360
  return {
    code: String(i + 1).padStart(3, '0'),
    hue,
    saturation: i < 360 ? 74 : 48,
    group: hue >= 120 && hue < 300 ? '冷色' : '暖色',
  }
})
function tint(swatch: (typeof colors)[number], light: number) {
  return 'hsl(' + swatch.hue + ' ' + swatch.saturation + '% ' + light + '%)'
}

export default function SwatchVirtual() {
  const [filter, choose] = useState('全部'),
    [active, select] = useState(colors[0])
  const view = useRef<HTMLDivElement>(null)
  const choices = colors.filter((color) => filter === '全部' || color.group === filter)
  function show(name: string) {
    if (view.current) view.current.scrollTop = 0
    choose(name)
  }
  return (
    <Card style={stack}>
      <style>{`.swatch-row:focus-visible{outline-offset:-2px}
 .swatch-row[aria-pressed=true]{background:var(--yuani-primary-soft);color:var(--yuani-primary)}
 @media(prefers-reduced-motion:no-preference){
 .swatch-dye{transition:fill .48s var(--yuani-ease-out)}
 .swatch-dye-group{transition:transform .55s var(--yuani-ease-out);transform-origin:270px 60px}
 }`}</style>
      <div style={row}>
        <Palette aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>色卡档案</strong>
        <span style={muted}>{choices.length} 张</span>
      </div>
      <svg
        viewBox="0 0 360 120"
        width="100%"
        role="img"
        aria-label={'色卡 ' + active.code + ' 海报预览'}
        style={{ borderRadius: 12 }}
      >
        <rect className="swatch-dye" width="360" height="120" fill={tint(active, 92)} />
        <g className="swatch-dye-group" style={{ transform: 'rotate(' + (active.hue % 80) + 'deg)' }}>
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse
              className="swatch-dye"
              key={i}
              cx="270"
              cy="18"
              rx="19"
              ry="44"
              fill={tint(active, i % 2 ? 36 : 56)}
              transform={'rotate(' + i * 30 + ' 270 60)'}
            />
          ))}
        </g>
        <circle className="swatch-dye" cx="270" cy="60" r="26" fill={tint(active, 19)} />
        <g className="swatch-dye" fill={tint(active, 20)}>
          <text x="20" y="33" fontSize="14" letterSpacing="2">
            CHROMA
          </text>
          <text x="18" y="93" fontSize="56" fontWeight="650">
            {active.code}
          </text>
        </g>
      </svg>
      <Segmented block aria-label="色系" options={['全部', '冷色', '暖色']} value={filter} onChange={show} />
      <List
        mode="virtual"
        aria-label="色卡档案"
        ref={view}
        items={choices}
        rowKey={(swatch) => swatch.code}
        height={200}
        itemHeight={50}
        renderItem={(c) => (
          <Button
            className="swatch-row"
            variant="secondary"
            aria-label={'选择色卡 ' + c.code}
            aria-pressed={c.code === active.code}
            onClick={() => select(c)}
            style={{ border: 0, height: 44, gap: 12, paddingInline: 10, fontVariantNumeric: 'tabular-nums' }}
          >
            <span>{c.code}</span>
            <span
              style={{ display: 'flex', flex: '1', overflow: 'hidden', borderRadius: 5, height: 24 }}
              aria-hidden
            >
              {[90, 72, 54, 36, 20].map((tone) => (
                <span key={tone} style={{ background: tint(c, tone), flex: '1' }} />
              ))}
            </span>
            <Check size={16} aria-hidden style={{ opacity: active.code === c.code ? 1 : 0 }} />
          </Button>
        )}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={muted} role="status">
          色相 {active.hue}° · {active.group}
        </span>
        <Button
          variant="secondary"
          onClick={() => {
            show('全部')
            select(colors[0])
          }}
        >
          <RotateCcw aria-hidden size={14} />
          还原配色
        </Button>
      </div>
    </Card>
  )
}
