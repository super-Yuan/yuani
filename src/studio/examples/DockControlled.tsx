import { useState } from 'react'
import { AiDock, Button, Card, Slider } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const edges = ['left', 'top', 'right', 'bottom'] as const
export default function DockControlled() {
  const [side, set] = useState<(typeof edges)[number]>('left')
  const [locked, lock] = useState(false)
  const [size, change] = useState(16)
  return (
    <AiDock
      title="阅读工具"
      edge={side}
      onEdgeChange={locked ? undefined : set}
      context={locked ? '位置已锁定' : '可调整位置'}
      main={
        <Card style={frame}>
          <div style={row}>
            {edges.map((edge) => (
              <Button
                variant={side === edge ? 'primary' : 'secondary'}
                key={edge}
                disabled={locked}
                onClick={() => set(edge)}
              >
                {{ left: '左侧', right: '右侧', top: '上方', bottom: '下方' }[edge]}
              </Button>
            ))}
          </div>
          <div style={{ fontSize: size }}>阅读结果时，可以将常用工具移至手边，同时保留正文的阅读进度。</div>
          <div style={row}>
            <Button variant="secondary" onClick={() => lock(!locked)}>
              {locked ? '解锁位置' : '锁定位置'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                lock(false)
                set('left')
                change(16)
              }}
            >
              恢复默认
            </Button>
          </div>
        </Card>
      }
      aside={
        <>
          <strong>正文字号 · {size} px</strong>
          <Slider aria-label="正文字号" min={14} max={24} value={size} onChange={change} />
        </>
      }
    />
  )
}
