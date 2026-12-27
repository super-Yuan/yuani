import { useId, useState } from 'react'
import { ArrowLeftRight, Frame } from 'lucide-react'
import { Badge, Button, Card, NumberInput, Switch } from '../../lib/Primitives.tsx'

export default function CanvasSize() {
  const id = useId()
  const [width, setWidth] = useState<number | null>(960)
  const [height, setHeight] = useState<number | null>(540)
  const [ratio, setRatio] = useState<number | null>(null)
  const scale = Math.min(168 / (width || 1), 100 / (height || 1))
  const row = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } as const

  function swap() {
    setWidth(height)
    setHeight(width)
    if (ratio) setRatio(1 / ratio)
  }
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`@media (prefers-reduced-motion:no-preference){
        .size-preview { transition: width .36s var(--yuani-ease-out), height .36s var(--yuani-ease-out); }
      }`}</style>
      <div style={row}>
        <Frame size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>画布尺寸</strong>
        <Badge tone="primary">{width && height ? width + ' × ' + height + ' px' : '待设置'}</Badge>
      </div>
      <div
        style={{
          display: 'grid',
          placeItems: 'center',
          height: 128,
          borderRadius: 10,
          background:
            'repeating-conic-gradient(var(--yuani-canvas) 0 25%, var(--yuani-surface) 0 50%) 50% / 16px 16px',
          border: '1px solid var(--yuani-border)',
        }}
      >
        {width && height ? (
          <svg
            className="size-preview"
            aria-hidden
            viewBox="0 0 180 110"
            preserveAspectRatio="xMidYMid slice"
            style={{
              width: width * scale,
              height: height * scale,
              borderRadius: 4,
              background: 'var(--yuani-primary-soft)',
            }}
          >
            <circle cx="104" cy="38" r="15" fill="var(--yuani-surface)" />
            <path d="M0 68 Q50 20 99 70 T180 60 V110 H0Z" fill="var(--yuani-primary)" opacity=".3" />
            <path d="M0 92 Q55 96 99 70 T180 50 V110 H0Z" fill="var(--yuani-primary)" opacity=".78" />
          </svg>
        ) : (
          <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>请输入宽度和高度</span>
        )}
      </div>
      <div
        style={{
          display: 'grid',
          gap: 12,
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%,152px),1fr))',
        }}
      >
        <div className="yuani-field">
          <label htmlFor={id + '-width'}>宽度</label>
          <NumberInput
            id={id + '-width'}
            aria-label="画布宽度"
            suffix="px"
            min={Math.max(64, Math.round(64 * (ratio ?? 1)))}
            max={Math.min(2048, Math.round(2048 * (ratio ?? 1)))}
            value={width}
            onChange={(next) => {
              setWidth(next)
              if (ratio && next) setHeight(Math.round(next / ratio))
            }}
          />
        </div>
        <div className="yuani-field">
          <label htmlFor={id + '-height'}>高度</label>
          <NumberInput
            id={id + '-height'}
            aria-label="画布高度"
            suffix="px"
            min={Math.max(64, Math.round(64 / (ratio ?? 1)))}
            max={Math.min(2048, Math.round(2048 / (ratio ?? 1)))}
            value={height}
            onChange={(next) => {
              setHeight(next)
              if (ratio && next) setWidth(Math.round(next * ratio))
            }}
          />
        </div>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <label style={row}>
          <Switch
            checked={ratio !== null}
            disabled={ratio === null && (!width || !height)}
            onChange={(e) => setRatio(e.target.checked && width && height ? width / height : null)}
          />
          锁定比例
        </label>
        <Button variant="secondary" disabled={!width || !height || width === height} onClick={swap}>
          <ArrowLeftRight size={15} aria-hidden />
          交换宽高
        </Button>
      </div>
    </Card>
  )
}
