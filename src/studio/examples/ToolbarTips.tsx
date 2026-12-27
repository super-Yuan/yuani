import { useState } from 'react'
import { AlignCenter, AlignLeft, AlignRight, RotateCcw, SquareDashed } from 'lucide-react'
import { Button, Card, Tooltip } from '../../lib/Primitives.tsx'

const tools = [
  ['left', '左对齐', AlignLeft],
  ['center', '居中对齐', AlignCenter],
  ['right', '右对齐', AlignRight],
] as const

export default function ToolbarTips() {
  const [align, setAlign] = useState<'left' | 'center' | 'right'>('left')
  const [border, toggle] = useState(true)
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>排版工具</strong>
      <div role="group" aria-label="文本工具" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {tools.map(([value, name, Icon]) => (
          <Tooltip content={name} key={value}>
            <Button
              style={{ padding: 9 }}
              variant={align === value ? 'primary' : 'secondary'}
              aria-label={name}
              aria-pressed={align === value}
              onClick={() => setAlign(value)}
            >
              <Icon size={16} />
            </Button>
          </Tooltip>
        ))}
        <Tooltip content={border ? '隐藏参考线' : '显示参考线'}>
          <Button
            style={{ padding: 9 }}
            aria-label="参考线"
            aria-pressed={border}
            variant={border ? 'primary' : 'secondary'}
            onClick={() => toggle(!border)}
          >
            <SquareDashed size={16} />
          </Button>
        </Tooltip>
        <Tooltip content="还原排版" placement="bottom">
          <Button
            variant="secondary"
            style={{ padding: 9 }}
            aria-label="还原排版"
            onClick={() => {
              setAlign('left')
              toggle(true)
            }}
          >
            <RotateCcw size={16} />
          </Button>
        </Tooltip>
      </div>
      <div style={{ borderRadius: 10, padding: 16, background: 'var(--yuani-canvas)' }}>
        <style>{`@media(prefers-reduced-motion:no-preference){.typeset-sample{transition:transform var(--yuani-duration-slow) var(--yuani-ease-out)}}`}</style>
        <div
          style={{
            border: '1px dashed ' + (border ? 'var(--yuani-control-border)' : 'transparent'),
            padding: '20px 8px',
            containerType: 'inline-size',
          }}
        >
          <div
            className="typeset-sample"
            style={{
              width: 'max-content',
              maxWidth: '100%',
              transform:
                align === 'center'
                  ? 'translateX(calc(50cqw - 50%))'
                  : align === 'right'
                    ? 'translateX(calc(100cqw - 100%))'
                    : 'none',
            }}
          >
            <strong style={{ fontSize: 18 }}>灵感手记</strong>
            <div style={{ color: 'var(--yuani-muted)', fontSize: 12, marginTop: 6 }}>VOL. 08　·　夏</div>
          </div>
        </div>
      </div>
    </Card>
  )
}
