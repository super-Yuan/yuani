import { useEffect, useRef, useState } from 'react'
import { Mic, Pause, Play, RotateCcw } from 'lucide-react'
import { Card, Button, Spinner, Badge, Progress } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const lines = ['云层渐渐散开，', '邮船驶出港口，', '新一天的故事开始了。']
export default function AudioSpinner() {
  const [step, update] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'playing' | 'paused'>('idle')
  const remaining = useRef(1300)
  const running = phase === 'playing'
  const done = step === lines.length
  useEffect(() => {
    if (!running || done) return
    const start = performance.now()
    let advanced = false
    const next = setTimeout(() => {
      advanced = true
      remaining.current = 1300
      update(step + 1)
    }, remaining.current)
    return () => {
      clearTimeout(next)
      if (!advanced) remaining.current = Math.max(0, remaining.current - (performance.now() - start))
    }
  }, [running, done, step])
  return (
    <Card style={stack}>
      <div style={row}>
        <Mic size={17} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>录音转写</strong>
        <Badge tone={done ? 'success' : 'neutral'}>{done ? '已完成' : '演示音轨'}</Badge>
      </div>
      <div style={{ ...stack, background: 'var(--yuani-canvas)', borderRadius: 12, padding: 16 }}>
        <div style={row}>
          <strong style={{ flex: 1 }}>港口的清晨</strong>
          {running && !done && <Spinner size={24} variant="bars" aria-label="正在转写" />}
        </div>
        <Progress aria-label="转写进度" max={lines.length} value={step} />
        <div role="status" style={{ lineHeight: 1.8, minHeight: 54, color: 'var(--yuani-muted)' }}>
          {step
            ? lines.slice(0, step).join('')
            : running
              ? '正在识别第一句…'
              : phase === 'paused'
                ? '转写已暂停。'
                : '模拟转写，不会打开麦克风。'}
        </div>
      </div>
      <div style={row}>
        <Button
          style={{ flex: '1 0 auto' }}
          disabled={done}
          onClick={() => {
            if (phase === 'idle') remaining.current = 1300
            setPhase(running ? 'paused' : 'playing')
          }}
        >
          {running && !done ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          {done ? '转写完成' : running ? '暂停' : phase === 'paused' ? '继续转写' : '开始转写'}
        </Button>
        <Button
          variant="secondary"
          disabled={phase === 'idle'}
          onClick={() => {
            setPhase('idle')
            update(0)
          }}
        >
          <RotateCcw size={15} aria-hidden />
          重置
        </Button>
      </div>
    </Card>
  )
}
