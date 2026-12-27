import { useState, useRef } from 'react'
import { ScanLine, StepBack, StepForward, BookmarkPlus, X } from 'lucide-react'
import { Button, Card, VideoPlayer } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

import { crossing } from '../../demo/media.ts'

const last = 287
export default function TrainFrames() {
  const video = useRef<HTMLVideoElement>(null)
  const [frame, update] = useState(0)
  const [pins, store] = useState<number[]>([48, 168])
  function seek(n: number) {
    const node = video.current!
    node.pause()
    node.currentTime = (Math.min(last, Math.max(n, 0)) + 0.5) / 24
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <ScanLine color="var(--yuani-primary)" size={19} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>逐帧观察</strong>
        <span style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--yuani-muted)', fontSize: 13 }}>
          第 {frame + 1} / 288 帧
        </span>
      </div>
      <VideoPlayer
        {...crossing}
        ref={video}
        subtitle="24 帧 / 秒 · 轨道旅行"
        onTimeUpdate={(n) => update(Math.min(last, Math.floor(n * 24)))}
      />
      <div style={{ ...row, gap: 8 }}>
        <Button
          variant="secondary"
          aria-label="上一帧"
          disabled={frame === 0}
          onClick={() => seek(frame - 1)}
        >
          <StepBack size={16} aria-hidden />
        </Button>
        <Button
          variant="secondary"
          aria-label="下一帧"
          disabled={frame === last}
          onClick={() => seek(frame + 1)}
        >
          <StepForward size={16} aria-hidden />
        </Button>
        <Button
          style={{ marginLeft: 'auto' }}
          disabled={pins.includes(frame) || pins.length >= 6}
          onClick={() => {
            video.current!.pause()
            store([...pins, frame].sort((a, b) => a - b))
          }}
        >
          <BookmarkPlus size={16} aria-hidden />
          标记此帧
        </Button>
      </div>
      <div style={{ ...row, gap: 8 }}>
        {pins.map((n) => (
          <div
            key={n}
            style={{
              display: 'flex',
              gap: 2,
              alignItems: 'center',
              padding: 3,
              background: 'var(--yuani-primary-soft)',
              borderRadius: 12,
            }}
          >
            <Button
              variant="secondary"
              style={{
                minHeight: 28,
                padding: '0 6px',
                border: 'none',
                color: 'var(--yuani-primary)',
                background: 'transparent',
              }}
              onClick={() => seek(n)}
            >
              第 {n + 1} 帧
            </Button>
            <Button
              variant="secondary"
              aria-label={'移除第 ' + (n + 1) + ' 帧'}
              style={{ minHeight: 28, width: 28, padding: 0, border: 'none', background: 'transparent' }}
              onClick={() => store(pins.filter((k) => k !== n))}
            >
              <X size={14} aria-hidden />
            </Button>
          </div>
        ))}
      </div>
      <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        逐帧按钮会暂停播放。最多保留六个标记，点击标记回看。
      </span>
    </Card>
  )
}
