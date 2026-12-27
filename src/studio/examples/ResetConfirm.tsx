import { useState } from 'react'
import { BookOpen, RotateCcw } from 'lucide-react'
import { Button, Card, Popconfirm, Slider } from '../../lib/Primitives.tsx'

export default function ResetConfirm() {
  const [size, setSize] = useState(20)
  const [spacing, setSpacing] = useState(1.8)
  const isDefault = size === 16 && spacing === 1.5
  const row = { display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' } as const
  const label = { ...row, fontSize: 13, color: 'var(--yuani-muted)' }
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
      @media(prefers-reduced-motion:no-preference){
        .reset-text-sample{transition:font-size var(--yuani-duration-base) var(--yuani-ease-out),line-height var(--yuani-duration-base) var(--yuani-ease-out)}
      }
    `}</style>
      <div style={{ ...row, flexWrap: 'wrap' }}>
        <BookOpen size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>阅读偏好</strong>
        <Popconfirm
          title="恢复默认排版？"
          description="字号将恢复为 16 px，行高为 1.5 倍。"
          disabled={isDefault}
          confirmText="确认重置"
          onConfirm={() => {
            setSize(16)
            setSpacing(1.5)
          }}
        >
          <Button variant="secondary">
            <RotateCcw size={15} aria-hidden />
            重置排版
          </Button>
        </Popconfirm>
      </div>
      <div
        className="reset-text-sample"
        style={{
          padding: 18,
          borderRadius: 10,
          background: 'var(--yuani-canvas)',
          fontSize: size,
          lineHeight: spacing,
        }}
      >
        <div style={{ fontSize: 12, color: 'var(--yuani-muted)', marginBottom: 8 }} role="status">
          {isDefault ? '默认排版' : '自定义排版'}
        </div>
        雨声停了，巷口的面包店刚刚开门。
      </div>
      <div>
        <div style={label}>
          字号 <strong>{size} px</strong>
        </div>
        <Slider
          aria-label="阅读字号"
          min={14}
          max={24}
          value={size}
          onChange={setSize}
          aria-valuetext={size + ' 像素'}
        />
        <div style={{ ...label, marginTop: 8 }}>
          行高 <strong>{spacing.toFixed(1)} 倍</strong>
        </div>
        <Slider
          aria-label="阅读行高"
          min={1.2}
          max={2}
          step={0.1}
          value={spacing}
          onChange={setSpacing}
          aria-valuetext={spacing + ' 倍'}
        />
      </div>
    </Card>
  )
}
