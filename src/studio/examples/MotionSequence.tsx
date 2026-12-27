import { useState } from 'react'
import { Pause, Play, RotateCcw, Send } from 'lucide-react'
import { Button, Card, Motion, Slider } from '../../lib/Primitives.tsx'

const flight = Array.from({ length: 17 }, (_, index) => {
  const offset = index / 16
  const t = offset - 0.5
  return {
    offset,
    x: t * 168,
    y: 200 * t * t - 24,
    rotate: 45 + (Math.atan2(400 * t, 168) * 180) / Math.PI,
    scale: 1.2 - t * t,
  }
})

export default function MotionSequence() {
  const [position, setPosition] = useState(0.35)
  const [playing, setPlaying] = useState(false)
  const [run, setRun] = useState(0)
  const percent = Math.round(position * 100)
  return (
    <Card className="ym-sequence">
      <style>{`
        .ym-sequence { display: grid; grid-template-columns: minmax(0,1fr); gap: 14px; }
        .ym-sequence > div:first-of-type { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .ym-sequence-sky { position: relative; height: 144px; overflow: hidden; border-radius: var(--yuani-radius-md);
          color: var(--yuani-primary); background: radial-gradient(var(--yuani-border) 1px, transparent 1px) center / 14px 14px var(--yuani-canvas); }
        .ym-sequence-path { position: absolute; top: calc(50% - 65px); left: calc(50% - 100px); }
        .ym-sequence-plane { position: absolute; top: calc(50% - 15px); left: calc(50% - 15px);
          display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%;
          background: var(--yuani-primary); color: var(--yuani-on-primary); box-shadow: 0 0 0 6px var(--yuani-primary-soft); }
      `}</style>
      <div>
        <strong style={{ fontSize: 16 }}>消息投递轨迹</strong>
        <strong style={{ color: 'var(--yuani-primary)', fontVariantNumeric: 'tabular-nums' }}>
          {percent}%
        </strong>
      </div>
      <div className="ym-sequence-sky" aria-hidden>
        <svg className="ym-sequence-path" width={200} height={130} viewBox="0 0 200 130">
          <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
            <path d="M16 91 Q100 -9 184 91" strokeDasharray="2 6" opacity={0.35} />
            <path
              d="M16 91 Q100 -9 184 91"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - position}
            />
            {[16, 184].map((x) => (
              <circle key={x} cx={x} cy={91} r={5} fill="var(--yuani-surface)" />
            ))}
          </g>
        </svg>
        <Motion
          className="ym-sequence-plane"
          frames={flight}
          duration={2400}
          easing="linear"
          replayKey={run}
          progress={playing ? undefined : position}
          onProgress={setPosition}
          onFinish={() => {
            setPosition(1)
            setPlaying(false)
          }}
        >
          <Send size={16} aria-hidden />
        </Motion>
      </div>
      <Slider
        aria-label="投递进度"
        aria-valuetext={percent + '%'}
        min={0}
        max={100}
        value={percent}
        onChange={(value) => {
          setPlaying(false)
          setPosition(value / 100)
        }}
      />
      <Button
        icon={
          playing ? (
            <Pause size={15} aria-hidden />
          ) : run ? (
            <RotateCcw size={15} aria-hidden />
          ) : (
            <Play size={15} aria-hidden />
          )
        }
        onClick={() => {
          if (!playing) {
            setPosition(0)
            setRun(run + 1)
          }
          setPlaying(!playing)
        }}
      >
        {playing ? '定格画面' : '从头播放'}
      </Button>
    </Card>
  )
}
