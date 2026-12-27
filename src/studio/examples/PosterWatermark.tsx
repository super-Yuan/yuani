import { useState } from 'react'
import { GalleryVerticalEnd } from 'lucide-react'
import { Card, Watermark, Segmented, Slider, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function PosterWatermark() {
  const [tag, mark] = useState('内部样张'),
    [strength, setStrength] = useState(23),
    [show, toggle] = useState(true)
  return (
    <Card style={stack}>
      <div style={row}>
        <GalleryVerticalEnd size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>海报打样</strong>
        <label style={row}>
          <Switch checked={show} onChange={(e) => toggle(e.currentTarget.checked)} />
          显示水印
        </label>
      </div>
      <Watermark
        content={tag}
        color="#fff"
        gap={[46, 32]}
        opacity={strength / 100}
        visible={show}
        style={{ overflow: 'hidden', borderRadius: 12, color: '#fcf1d7', background: '#073c38' }}
      >
        <svg
          aria-hidden
          viewBox="0 0 400 210"
          preserveAspectRatio="xMaxYMid slice"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        >
          <circle cx="374" cy="137" r="111" fill="#ffc166" />
          {Array.from({ length: 14 }, (_, i) => (
            <ellipse
              fill="#fc6841"
              cx="294"
              cy="66"
              rx="21"
              ry="59"
              key={i}
              transform={'rotate(' + (i * 360) / 14 + ' 294 134)'}
            />
          ))}
          <circle fill="#452d45" cx="294" cy="134" r="28" />
          <path d="M0 0H190L100 210H0Z" fill="#073c38" opacity=".76" />
        </svg>
        <div style={{ position: 'relative', padding: '22px 24px', textShadow: '0 1px 6px #073c38' }}>
          <div style={{ fontSize: 12, letterSpacing: 3 }}>BOTANICA</div>
          <div
            style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.22, letterSpacing: 5, margin: '15px 0' }}
          >
            夏日
            <br />
            花市
          </div>
          <strong style={{ fontSize: 14 }}>06.21 — 06.23</strong>
        </div>
      </Watermark>
      <Segmented
        block
        aria-label="样张文字"
        value={tag}
        onChange={mark}
        options={['内部样张', '仅供审阅', '禁止转载']}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong>不透明度</strong>
        <output>{strength}%</output>
      </div>
      <Slider
        aria-label="不透明度"
        min={5}
        max={60}
        value={strength}
        onChange={setStrength}
        disabled={!show}
      />
    </Card>
  )
}
