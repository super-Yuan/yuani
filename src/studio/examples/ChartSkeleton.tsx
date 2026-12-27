import { useState, useEffect } from 'react'
import { ChartColumn, CloudOff, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Skeleton } from '../../lib/Primitives.tsx'

export default function ChartSkeleton() {
  const [phase, setPhase] = useState<'ready' | 'request' | 'error' | 'retry'>('ready')
  const busy = phase === 'request' || phase === 'retry'
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => setPhase(phase === 'request' ? 'error' : 'ready'), 1400)
    return () => window.clearTimeout(timer)
  }, [phase, busy])
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <ChartColumn size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>本周创作</strong>
        <Badge role="status" tone={busy ? 'neutral' : phase === 'error' ? 'danger' : 'primary'}>
          {busy ? '加载中' : phase === 'error' ? '加载失败' : '共 28 篇'}
        </Badge>
      </div>
      <Skeleton loading={busy} aria-label="正在加载图表" variant="rect" height={148}>
        {phase === 'error' ? (
          <div
            role="alert"
            style={{
              height: 148,
              borderRadius: 10,
              background: 'var(--yuani-canvas)',
              display: 'grid',
              justifyItems: 'center',
              alignContent: 'center',
              gap: 10,
            }}
          >
            <CloudOff size={27} color="var(--yuani-muted)" aria-hidden />
            暂时无法读取统计数据
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gap: 6,
              height: 148,
              gridTemplateColumns: 'repeat(7,minmax(0,1fr))',
              alignItems: 'end',
            }}
          >
            <style>{`@media(prefers-reduced-motion:no-preference){.weekly-chart-bar{animation:weekly-chart-in .45s var(--yuani-ease-out) backwards;transform-origin:bottom}@keyframes weekly-chart-in{from{transform:scaleY(.3);opacity:.2}}}`}</style>
            {[2, 5, 3, 7, 4, 6, 1].map((value, i) => (
              <div
                key={i}
                style={{
                  display: 'grid',
                  justifyItems: 'center',
                  color: 'var(--yuani-muted)',
                  fontSize: 12,
                  gap: 5,
                }}
              >
                {value}
                <span
                  className="weekly-chart-bar"
                  style={{
                    animationDelay: i * 32 + 'ms',
                    background:
                      value === 7
                        ? 'var(--yuani-primary)'
                        : 'color-mix(in srgb,var(--yuani-primary) 32%,var(--yuani-surface))',
                    height: value * 14,
                    borderRadius: '5px 5px 0 0',
                    width: 'min(100%,28px)',
                  }}
                />
                {'一二三四五六日'[i]}
              </div>
            ))}
          </div>
        )}
      </Skeleton>
      <Button
        variant={phase === 'error' ? 'primary' : 'secondary'}
        disabled={busy}
        onClick={() => setPhase(phase === 'ready' ? 'request' : 'retry')}
      >
        <RotateCcw size={15} aria-hidden />
        {busy ? '正在加载' : phase === 'ready' ? '模拟请求失败' : '重新请求'}
      </Button>
    </Card>
  )
}
