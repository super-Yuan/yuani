import { useEffect, useState } from 'react'
import { Images, Pause, Play, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Progress } from '../../lib/Primitives.tsx'

export default function PhotoProgress() {
  const [done, setDone] = useState(8)
  const [running, run] = useState(false)
  const complete = done === 24
  useEffect(() => {
    if (!running || complete) return
    const timer = window.setInterval(() => setDone((n) => Math.min(n + 1, 24)), 200)
    return () => window.clearInterval(timer)
  }, [running, complete])
  function reset() {
    run(false)
    setDone(0)
  }
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Images size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>批量压缩图片</strong>
        <Badge tone={complete ? 'success' : running ? 'primary' : 'neutral'}>
          {complete ? '已完成' : running ? '处理中' : done ? '已暂停' : '准备就绪'}
        </Badge>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12,minmax(0,1fr))', gap: 4 }} aria-hidden>
        <style>{`@media(prefers-reduced-motion:no-preference){.photo-tile{transition:background .28s, transform .28s var(--yuani-ease-out);}}`}</style>
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className="photo-tile"
            style={{
              height: 25,
              borderRadius: 5,
              background:
                i < done
                  ? 'var(--yuani-success-soft)'
                  : running && i === done
                    ? 'var(--yuani-primary-soft)'
                    : 'var(--yuani-canvas)',
              display: 'grid',
              placeItems: 'center',
              transform: running && i === done ? 'scale(.87)' : 'none',
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background:
                  i < done
                    ? 'var(--yuani-success)'
                    : running && i === done
                      ? 'var(--yuani-primary)'
                      : 'var(--yuani-border)',
              }}
            />
          </span>
        ))}
      </div>
      <div style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>已处理 {done} / 24 张 · 本地模拟</div>
      <Progress max={24} value={done} aria-label="图片处理进度" tone={complete ? 'success' : 'primary'} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <Button
          style={{ flex: '1 0 auto' }}
          onClick={() => {
            if (complete) {
              setDone(0)
              run(true)
            } else run(!running)
          }}
        >
          {running && !complete ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          {complete ? '重新模拟' : running ? '暂停处理' : done ? '继续处理' : '开始处理'}
        </Button>
        <Button variant="secondary" onClick={reset}>
          <RotateCcw size={15} aria-hidden />
          重置进度
        </Button>
      </div>
    </Card>
  )
}
