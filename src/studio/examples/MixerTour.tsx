import { useEffect, useRef, useState } from 'react'
import { AudioLines, Play, Square, Volume2 } from 'lucide-react'
import { Card, Button, Segmented, Slider, Tour } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

const tracks = [
  { name: '玻璃琴', wave: 'sine', notes: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 523.25] },
  { name: '木琴', wave: 'triangle', notes: [329.63, 392, 493.88, 392, 440, 329.63, 293.66, 261.63] },
] as const
export default function MixerTour() {
  const [open, show] = useState(false),
    [name, choose] = useState<string>(tracks[0].name)
  const [volume, change] = useState(45),
    [playing, play] = useState(false),
    [error, warn] = useState(false)
  const source = useRef<HTMLDivElement>(null),
    level = useRef<HTMLDivElement>(null),
    listen = useRef<HTMLButtonElement>(null)
  const output = useRef<{ ctx: AudioContext; mix: GainNode } | null>(null)
  const track = tracks.find((t) => t.name === name)!
  function disconnect() {
    const session = output.current
    output.current = null
    if (session) void session.ctx.close()
  }
  function stop() {
    disconnect()
    play(false)
  }
  useEffect(() => disconnect, [])
  async function preview() {
    if (playing) return stop()
    warn(false)
    let ctx: AudioContext | undefined
    try {
      ctx = new AudioContext()
      const mix = ctx.createGain()
      output.current = { ctx, mix }
      mix.connect(ctx.destination)
      mix.gain.value = volume / 600
      play(true)
      await ctx.resume()
      if (output.current?.mix !== mix) return
      const start = ctx.currentTime
      for (const [i, frequency] of track.notes.entries()) {
        const from = start + i * 0.5,
          osc = ctx.createOscillator(),
          envelope = ctx.createGain()
        osc.type = track.wave
        osc.frequency.value = frequency
        osc.connect(envelope).connect(mix)
        envelope.gain.setValueAtTime(0, from)
        envelope.gain.linearRampToValueAtTime(1, from + 0.015)
        envelope.gain.exponentialRampToValueAtTime(0.001, from + 0.45)
        osc.start(from)
        osc.stop(from + 0.5)
        if (i === track.notes.length - 1)
          osc.onended = () => {
            if (output.current?.mix === mix) stop()
          }
      }
    } catch {
      if (ctx && output.current?.ctx !== ctx) return
      stop()
      warn(true)
    }
  }
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .sound-track{transition:height var(--yuani-duration-base) var(--yuani-ease-out)}
 .sound-track[data-active]{animation:sound-level .48s ease-in-out infinite alternate}
 @keyframes sound-level{from{scale:1 .38;opacity:.55}to{scale:1 1;opacity:1}}
 }`}</style>
      <div style={row}>
        <AudioLines aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>声音工作台</strong>
        <Button
          variant="secondary"
          onClick={() => {
            stop()
            show(true)
          }}
        >
          混音教学
        </Button>
      </div>
      <div ref={source} style={{ ...stack, gap: 12 }}>
        <Segmented
          block
          aria-label="切换音色"
          value={name}
          options={tracks.map((t) => t.name)}
          onChange={(value) => {
            stop()
            choose(value)
          }}
        />
        <div
          aria-hidden
          style={{
            display: 'flex',
            height: 96,
            gap: 3,
            alignItems: 'center',
            borderRadius: 12,
            paddingInline: 16,
            background: 'var(--yuani-primary-soft)',
          }}
        >
          {Array.from({ length: 32 }, (_, i) => (
            <span
              key={i}
              className="sound-track"
              data-active={playing || undefined}
              style={{
                flex: 1,
                borderRadius: 6,
                animationDelay: -i * 0.085 + 's',
                height: 4 + (track.notes[i % 8] / 1000) * volume * 0.73 * (1 - 0.18 * (i % 4)),
                background: i % 8 < 4 ? 'var(--yuani-primary)' : 'var(--yuani-chart-3)',
              }}
            />
          ))}
        </div>
      </div>
      <div ref={level} style={{ ...stack, gap: 8 }}>
        <div style={row}>
          <Volume2 size={17} aria-hidden />
          <span style={{ marginRight: 'auto' }}>音量</span>
          <strong>{volume}%</strong>
        </div>
        <Slider
          aria-label="音量"
          value={volume}
          onChange={(value) => {
            change(value)
            const mix = output.current?.mix
            if (mix) mix.gain.setTargetAtTime(value / 600, mix.context.currentTime, 0.02)
          }}
        />
      </div>
      <div style={row}>
        <span
          role="status"
          style={{
            marginRight: 'auto',
            fontSize: 13,
            color: error ? 'var(--yuani-danger-text)' : 'var(--yuani-muted)',
          }}
        >
          {error ? '当前浏览器无法播放音频' : playing ? name + ' · 播放中' : '本地合成 · 4 秒'}
        </span>
        <Button ref={listen} onClick={preview}>
          {playing ? <Square size={14} aria-hidden /> : <Play size={15} aria-hidden />}
          {playing ? '停止试听' : '试听片段'}
        </Button>
      </div>
      <Tour
        open={open}
        onOpenChange={show}
        steps={[
          {
            target: source,
            title: '挑选音色',
            description: '玻璃琴清亮，木琴低沉。切换音色时，下面的音柱也会跟着变化。',
          },
          {
            target: level,
            title: '调节音量',
            description: '拖动滑块或使用方向键。试听时也能调节，建议先从低音量开始。',
          },
          {
            target: listen,
            title: '试听四秒旋律',
            description: '完成引导后再点试听，音符会在本机合成。播放中可随时停止。',
            placement: 'top',
          },
        ]}
      />
    </Card>
  )
}
