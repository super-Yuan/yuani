import { useState } from 'react'
import { Shapes, Circle, Square, Undo2 } from 'lucide-react'
import { Badge, Card, FloatButton } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const palette = ['#4168e7', '#ffb640', '#24b69e', '#f47968', '#9173d6']
const centers = [
  [102, 79],
  [171, 135],
  [95, 156],
  [164, 61],
  [225, 69],
  [37, 101],
  [236, 124],
  [45, 187],
  [189, 193],
]

export default function SketchFloat() {
  const [layers, draw] = useState(['圆形', '方形'])
  const full = layers.length >= centers.length
  function add(shape: string) {
    if (!full) draw([...layers, shape])
  }
  return (
    <Card style={stack}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .paper-shape{animation:paper-bloom .42s cubic-bezier(.14,.82,.34,1.32);transform-origin:center;transform-box:fill-box}
    @keyframes paper-bloom{from{scale:.4;opacity:0;rotate:-10deg}}
   }`}</style>
      <div style={row}>
        <Shapes size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>几何画板</strong>
        <Badge role="status" tone={full ? 'warning' : 'primary'}>
          {layers.length} / {centers.length} 层
        </Badge>
      </div>
      <div
        style={{
          position: 'relative',
          borderRadius: 12,
          height: 254,
          backgroundColor: 'var(--yuani-canvas)',
          backgroundImage: 'radial-gradient(var(--yuani-border) 1px, transparent 1px)',
          backgroundSize: '12px 12px',
          boxShadow: 'inset 0 0 0 1px var(--yuani-border)',
        }}
      >
        <svg
          role="img"
          aria-label={layers.length ? layers.join('、') : '空白画板'}
          width="100%"
          height="100%"
          viewBox="0 0 290 236"
          style={{ display: 'block' }}
        >
          {layers.map((shape, i) => {
            const [x, y] = centers[i]
            return (
              <g key={i} className="paper-shape" fill={palette[i % palette.length]} opacity=".92">
                {shape === '圆形' ? (
                  <circle cx={x} cy={y} r={i === 0 ? 49 : 31} />
                ) : (
                  <rect
                    x={x - 32}
                    y={y - 32}
                    width="64"
                    height="64"
                    rx="12"
                    transform={'rotate(' + (i % 2 ? 14 : -14) + ' ' + x + ' ' + y + ')'}
                  />
                )}
              </g>
            )
          })}
        </svg>
        <FloatButton
          label="画板工具"
          position="absolute"
          actions={[
            { label: '添加圆形', icon: <Circle size={16} />, onClick: () => add('圆形'), disabled: full },
            { label: '添加方形', icon: <Square size={16} />, onClick: () => add('方形'), disabled: full },
            {
              label: '撤销',
              icon: <Undo2 size={16} />,
              onClick: () => draw(layers.slice(0, -1)),
              disabled: !layers.length,
            },
          ]}
        />
      </div>
      <span style={muted}>
        {full ? '画板已满，可撤销最后添加的图形。' : '展开右下角的工具，可叠加图形或撤销。'}
      </span>
    </Card>
  )
}
