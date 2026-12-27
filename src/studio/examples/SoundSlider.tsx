import { useState } from 'react'
import { Headphones, Volume2, VolumeX } from 'lucide-react'
import { Badge, Button, Card, Slider } from '../../lib/Primitives.tsx'

const waveform = Array.from(
  { length: 52 },
  (_, i) => 10 + Math.round(Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.19)) * 62),
)
const presets = [25, 50, 75, 100]

export default function SoundSlider() {
  const [level, setLevel] = useState(65)
  const [previous, remember] = useState(65)
  function adjust(amount: number) {
    if (amount > 0) remember(amount)
    setLevel(amount)
  }
  const row = { display: 'flex', gap: 10, alignItems: 'center' } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
     .volume-preview{display:flex;align-items:center;gap:3px;height:86px;padding:0 14px;background:var(--yuani-canvas);border-radius:var(--yuani-radius-md)}
     .volume-preview span{flex:1;border-radius:8px}
     @media(prefers-reduced-motion:no-preference){
       .volume-preview span{transition:scale 160ms var(--yuani-ease-out),background-color var(--yuani-duration-base)}
     }
   `}</style>
      <div style={row}>
        <Headphones size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>音量预览</strong>
        <Badge tone={level ? 'primary' : 'neutral'}>{level ? level + '%' : '已静音'}</Badge>
      </div>
      <div className="volume-preview" aria-hidden>
        {waveform.map((height, index) => (
          <span
            key={index}
            style={{
              height,
              scale: '1 ' + (level ? level / 100 : 2 / height),
              backgroundColor: level ? 'var(--yuani-primary)' : 'var(--yuani-control-border)',
              opacity: 0.45 + height / 145,
            }}
          />
        ))}
      </div>
      <div style={row}>
        <Button
          variant="secondary"
          style={{ padding: 8, flexShrink: 0 }}
          onClick={() => adjust(level ? 0 : previous)}
          aria-label={level ? '静音' : '恢复音量'}
        >
          {level ? <Volume2 size={17} aria-hidden /> : <VolumeX size={17} aria-hidden />}
        </Button>
        <Slider aria-label="音量" value={level} aria-valuetext={level + '%'} onChange={adjust} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 6 }}>
        {presets.map((n) => (
          <Button
            key={n}
            variant={level === n ? 'primary' : 'secondary'}
            aria-pressed={level === n}
            style={{ paddingInline: 2, fontSize: 13 }}
            onClick={() => adjust(n)}
          >
            {n}%
          </Button>
        ))}
      </div>
      <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>拖动查看波形变化，本示例不播放声音。</span>
    </Card>
  )
}
