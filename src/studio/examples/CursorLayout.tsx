import { useState } from 'react'
import { ChartColumn, Pause, Play } from 'lucide-react'
import { AgentCursor, Badge, Button, Card } from '../../lib/Primitives.tsx'

const volume = [17, 24, 32, 21, 28, 19, 14]
export default function CursorLayout() {
  const [span, choose] = useState<6 | 12>(6)
  const [state, setState] = useState<'ready' | 'playing' | 'paused' | 'done'>('ready')
  const active = state === 'playing' || state === 'paused'
  const done = state === 'done'
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <strong style={{ marginRight: 'auto' }}>每周工单趋势</strong>
        {([6, 12] as const).map((size) => (
          <Button
            key={size}
            variant={span === size ? 'primary' : 'secondary'}
            aria-pressed={span === size}
            onClick={() => {
              choose(size)
              setState('ready')
            }}
          >
            {size} 列
          </Button>
        ))}
      </div>
      <AgentCursor
        aria-label="图表摆放"
        paused={state === 'paused'}
        duration={2600}
        step={active ? { stage: 'layout', label: '柱状图', source: 'library', target: 'slot', span } : null}
        onFinish={() => setState('done')}
        style={{ display: 'grid', gap: 28, padding: 12, borderRadius: 12, background: 'var(--yuani-canvas)' }}
      >
        <Badge
          tone="primary"
          data-cursor-anchor="library"
          style={{ justifySelf: 'start', gap: 6, padding: 8 }}
        >
          <ChartColumn size={15} aria-hidden /> 柱状图
        </Badge>
        <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }}>
          <div
            data-cursor-anchor="slot"
            style={{
              gridColumn: span === 12 ? 'span 2' : '2',
              minHeight: 116,
              display: 'grid',
              alignItems: 'center',
              borderRadius: 10,
              border: '1px dashed var(--yuani-control-border)',
              padding: 12,
              background: 'var(--yuani-surface)',
            }}
          >
            {done ? (
              <div
                role="img"
                aria-label={'周一至周日工单量 ' + volume.join('、')}
                style={{ height: 86, display: 'flex', gap: 4, alignItems: 'end' }}
              >
                {volume.map((value, i) => (
                  <span
                    key={i}
                    style={{
                      flex: 1,
                      height: value * 3 + '%',
                      borderRadius: '4px 4px 0 0',
                      background:
                        value === Math.max(...volume) ? 'var(--yuani-primary)' : 'var(--yuani-primary-soft)',
                    }}
                  />
                ))}
              </div>
            ) : (
              <span style={{ color: 'var(--yuani-muted)', textAlign: 'center' }}>{span} 列区域</span>
            )}
          </div>
          {span === 6 && (
            <div style={{ gridArea: '1 / 1', display: 'grid', alignContent: 'center', gap: 6, padding: 10 }}>
              <span style={{ color: 'var(--yuani-muted)' }}>本周工单</span>
              <strong style={{ fontSize: 24 }}>{volume.reduce((sum, n) => sum + n, 0)}</strong>
            </div>
          )}
        </div>
      </AgentCursor>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Button
          icon={state === 'playing' ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          onClick={() => setState(state === 'playing' ? 'paused' : 'playing')}
        >
          {state === 'playing' ? '暂停' : state === 'paused' ? '继续' : done ? '重新放置' : '放置图表'}
        </Button>
        <Button variant="secondary" disabled={state === 'ready'} onClick={() => setState('ready')}>
          清空
        </Button>
        {done && <Badge tone="success">已占用 {span} 列</Badge>}
      </div>
    </Card>
  )
}
