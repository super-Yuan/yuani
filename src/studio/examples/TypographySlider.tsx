import { useId, useState } from 'react'
import { RotateCcw, Type } from 'lucide-react'
import { Button, Card, Slider } from '../../lib/Primitives.tsx'

export default function TypographySlider() {
  const id = useId()
  const [size, resize] = useState(18)
  const [leading, space] = useState(1.6)
  return (
    <Card className="type-slider">
      <style>{`
      .type-slider{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
      .type-slider > div, .type-slider label{display:flex;align-items:center;gap:8px}
      .type-slider label{font-size:var(--yuani-text-sm);justify-content:space-between}
      .type-slider label strong{color:var(--yuani-primary);font-variant-numeric:tabular-nums}
      .type-slider p{margin:0;padding:0 14px;border-radius:var(--yuani-radius-md);background:var(--yuani-canvas);min-height:108px;display:grid;align-content:center}
      @media(prefers-reduced-motion:no-preference){
        .type-slider p{transition:font-size var(--yuani-duration-fast),line-height var(--yuani-duration-fast)}
      }
   `}</style>
      <div>
        <Type size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>阅读排版</strong>
        <Button
          variant="secondary"
          onClick={() => {
            resize(18)
            space(1.6)
          }}
          disabled={size === 18 && leading === 1.6}
        >
          <RotateCcw size={15} aria-hidden />
          还原
        </Button>
      </div>
      <p style={{ fontSize: size, lineHeight: leading }}>
        <span>
          风吹动窗帘，
          <br />
          光落在书页上。
        </span>
      </p>
      <section>
        <label htmlFor={id}>
          字号<strong>{size} px</strong>
        </label>
        <Slider
          aria-label="字号"
          id={id}
          min={14}
          max={24}
          value={size}
          aria-valuetext={size + ' 像素'}
          onChange={resize}
        />
      </section>
      <section>
        <label htmlFor={id + '-spacing'}>
          行高<strong>{leading.toFixed(1)} 倍</strong>
        </label>
        <Slider
          aria-label="行高"
          id={id + '-spacing'}
          min={1.2}
          max={2}
          step={0.1}
          value={leading}
          aria-valuetext={leading + ' 倍'}
          onChange={space}
        />
      </section>
    </Card>
  )
}
