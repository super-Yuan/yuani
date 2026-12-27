import { useEffect, useState } from 'react'
import { Button, Card, Think } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  gap: 'var(--yuani-space-4)',
  overflowWrap: 'anywhere',
} as const
const row = { display: 'flex', gap: 'var(--yuani-space-2)', alignItems: 'center', flexWrap: 'wrap' } as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.7 }

export default function RetryThink() {
  const [phase, setPhase] = useState<'error' | 'running' | 'done'>('error')
  const [attempts, count] = useState(0)
  const [details, show] = useState(false)
  useEffect(() => {
    if (phase !== 'running') return
    const timer = window.setTimeout(() => setPhase('done'), 1800)
    return () => window.clearTimeout(timer)
  }, [phase])
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>入库单 · RK-072</strong>
        <span style={note}>重试 {attempts} 次</span>
      </div>
      <Think
        title="单据识别"
        status={phase}
        elapsed={phase === 'error' ? 2.6 : undefined}
        summary={
          phase === 'error'
            ? '预览图读取超时。重试会使用本地缓存的单据。'
            : phase === 'running'
              ? '正在从缓存读取单号和明细…'
              : '已提取两项明细，共 36 件，待核对。'
        }
        onRetry={() => {
          count(attempts + 1)
          setPhase('running')
        }}
        actions={
          phase === 'done' ? (
            <Button variant="secondary" onClick={() => show(!details)}>
              {details ? '收起明细' : '核对明细'}
            </Button>
          ) : undefined
        }
      />
      {details && <div style={note}>文件夹 24 件 · 档案盒 12 件</div>}
      {phase === 'done' && (
        <Button
          variant="secondary"
          onClick={() => {
            show(false)
            setPhase('error')
          }}
        >
          再次模拟超时
        </Button>
      )}
    </Card>
  )
}
