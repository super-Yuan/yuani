import { useEffect, useRef, useState } from 'react'
import { Repeat2, RotateCcw, Square, Headphones } from 'lucide-react'
import { Card, AudioPlayer, Slider, Button } from '../../lib/Primitives.tsx'
import { music } from '../../demo/media.ts'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const length = 12
const percent = (n: number) => (Math.min(n, length) / length) * 100 + '%'
export default function LoopPractice() {
  const player = useRef<HTMLAudioElement>(null)
  const [start, setStart] = useState(2)
  const [end, setEnd] = useState(6)
  const [active, switchMode] = useState(false)
  const [playing, play] = useState(false)
  const [time, tick] = useState(0)
  const [failed, fail] = useState(false)
  const song = music[1]
  function repeat() {
    const audio = player.current
    if (!audio || !active || audio.seeking) return
    if (audio.currentTime >= end || audio.currentTime < start - 0.01) audio.currentTime = start
  }
  // Media timeupdate alone can be several hundred milliseconds apart.
  useEffect(() => {
    if (!active || !playing) return
    let frame = 0
    function watch() {
      repeat()
      frame = requestAnimationFrame(watch)
    }
    watch()
    return () => cancelAnimationFrame(frame)
  }, [active, playing, start, end])
  async function practice(on: boolean) {
    const audio = player.current
    if (!audio) return
    fail(false)
    switchMode(on)
    if (!on) {
      audio.pause()
      return
    }
    try {
      audio.currentTime = start
      await audio.play()
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      fail(true)
      switchMode(false)
    }
  }
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .loop-section{transition:background-color .3s var(--yuani-ease-out),transform .3s var(--yuani-ease-out)}
 .loop-section[data-current]{transform:scaleY(1.16)}
 }`}</style>
      <div style={row}>
        <Headphones size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>听音练习</strong>
        <span style={muted} role="status">
          {active ? '循环中 · ' : ''}
          {(end - start).toFixed(1)} 秒
        </span>
      </div>
      <div
        style={{
          ...stack,
          gap: 10,
          background: 'var(--yuani-canvas)',
          borderRadius: 12,
          padding: '18px 16px 12px',
        }}
      >
        <div
          aria-hidden
          style={{ display: 'flex', height: 42, alignItems: 'center', gap: 3, position: 'relative' }}
        >
          {Array.from({ length: length * 2 }, (_, i) => {
            const picked = i >= start * 2 && i < end * 2
            const current = Math.floor(time * 2) === i
            return (
              <span
                key={i}
                className="loop-section"
                data-current={current || undefined}
                style={{
                  height: 22 + Math.abs(Math.sin(i * 0.6)) * 13,
                  flex: 1,
                  borderRadius: 4,
                  background: current ? 'var(--yuani-primary)' : picked ? '#36b397' : 'var(--yuani-border)',
                }}
              />
            )
          })}
          <span
            style={{
              position: 'absolute',
              height: 44,
              width: 2,
              background: 'var(--yuani-primary)',
              left: percent(time),
            }}
          />
        </div>
        <div style={{ ...row, justifyContent: 'space-between', ...muted }}>
          {[0, 3, 6, 9, 12].map((n) => (
            <span key={n}>{n}s</span>
          ))}
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          alignItems: 'center',
          gridTemplateColumns: 'auto minmax(0,1fr) 46px',
          gap: 12,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <strong>起点</strong>
        <Slider
          aria-label="起点"
          aria-valuetext={start + ' 秒'}
          min={0}
          max={end - 0.5}
          value={start}
          step={0.5}
          onChange={(v) => {
            setStart(v)
            if (player.current) player.current.currentTime = v
          }}
        />
        <span style={{ ...muted, textAlign: 'right' }}>{start.toFixed(1)} 秒</span>
        <strong>终点</strong>
        <Slider
          aria-label="终点"
          aria-valuetext={end + ' 秒'}
          min={start + 0.5}
          max={length}
          value={end}
          step={0.5}
          onChange={setEnd}
        />
        <span style={{ ...muted, textAlign: 'right' }}>{end.toFixed(1)} 秒</span>
      </div>
      <AudioPlayer
        title={song.title}
        src={song.src}
        ref={player}
        loop={active}
        onLoopChange={(on) => void practice(on)}
        onPlay={() => play(true)}
        onPause={() => play(false)}
        artwork={<Repeat2 size={24} />}
        subtitle={active ? '循环练习' : '自由试听'}
        onTimeUpdate={(seconds) => {
          tick(seconds)
          if (playing) repeat()
        }}
      />
      {failed && (
        <span role="alert" style={{ ...muted, color: 'var(--yuani-danger-text)' }}>
          暂时无法开始，请再试一次。
        </span>
      )}
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button
          variant="secondary"
          onClick={() => {
            setStart(2)
            setEnd(6)
            if (player.current) player.current.currentTime = 2
          }}
        >
          <RotateCcw size={14} aria-hidden />
          重置区间
        </Button>
        <Button onClick={() => void practice(!active)}>
          {active ? <Square size={14} aria-hidden /> : <Repeat2 size={16} aria-hidden />}
          {active ? '结束练习' : '开始练习'}
        </Button>
      </div>
    </Card>
  )
}
