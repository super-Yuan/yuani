import { useState } from 'react'
import { Check, Pause, Play, RotateCcw, Send } from 'lucide-react'
import { Button, Card, Motion, Slider, Switch, type MotionTrack } from '../../lib/Primitives.tsx'

const labels = ['图标', '标题', '数据', '状态']
const colors = ['var(--yuani-primary)', '#8465e8', '#0a9d95', '#df8b26']
const steps: MotionTrack[] = [
  { target: 0, at: 0, duration: 600, preset: 'pop' },
  { target: 1, at: 380, duration: 540, preset: 'slide' },
  { target: 2, at: 780, duration: 620, frames: [{ y: 16, opacity: 0 }, { y: -3, offset: 0.78 }, {}] },
  { target: 3, at: 1170, duration: 630, preset: 'scale', spring: { stiffness: 210, damping: 16 } },
]

export default function MotionTimeline() {
  const [serial, setSerial] = useState(false)
  const [slow, setSlow] = useState(false)
  const [playing, play] = useState(true)
  const [position, seek] = useState(0)
  const [run, restart] = useState(0)
  let length = 0
  const tracks = steps.map((step) => {
    const at = serial ? length : (step.at ?? 0)
    length = Math.max(length, at + (step.duration ?? 0))
    return { ...step, at }
  })
  const elapsed = Math.round(length * position)
  const jump = (ms: number) => {
    play(false)
    seek(ms / length)
  }
  const replay = () => {
    seek(0)
    restart(run + 1)
    play(true)
  }

  return (
    <Card className="ym-timeline">
      <style>{`
        .ym-timeline { display:grid; gap:16px; grid-template-columns:minmax(0,1fr); font-variant-numeric:tabular-nums; }
        .ym-timeline header, .ym-timeline header label, .ym-timeline-controls, .ym-timeline-tools {
          display:flex; align-items:center; gap:10px; }
        .ym-timeline header { flex-wrap:wrap; justify-content:space-between; }
        .ym-timeline header label { cursor:pointer; font-size:13px; }
        .ym-timeline-stage { display:grid; gap:9px 12px; align-items:center; grid-template-columns:auto minmax(0,1fr);
          min-height:126px; border-radius:var(--yuani-radius-lg); padding:18px;
          background:linear-gradient(120deg,var(--yuani-primary-soft),var(--yuani-canvas)); }
        .ym-timeline-stage > div:first-child { display:grid; place-items:center; width:38px; height:38px;
          color:var(--yuani-on-primary); border-radius:12px; background:var(--yuani-primary); box-shadow:0 6px 12px #275dea29; }
        .ym-timeline-stage > div:nth-child(2) { font-weight:600; font-size:15px; }
        .ym-timeline-stage > div:nth-child(3) { grid-column:1/-1; display:flex; gap:7px; align-items:baseline; flex-wrap:wrap; }
        .ym-timeline-stage small { color:var(--yuani-muted); font-size:13px; }
        .ym-timeline-stage b { font-size:24px; line-height:1.2; letter-spacing:-.5px; }
        .ym-timeline-stage > div:last-child { grid-column:1/-1; justify-self:start; display:flex; align-items:center;
          gap:5px; font-size:12px; font-weight:600; color:var(--yuani-success-text); }
        .ym-timeline-controls > button { width:38px; flex:none; padding:0; }
        .ym-timeline-controls .yuani-slider-grip, .ym-timeline-controls .yuani-slider-fill {
          transition-property: scale, border-width, box-shadow, background-color !important; }
        .ym-timeline-controls > span { margin:0 4px; flex:1; min-width:0; }
        .ym-timeline-tools { justify-content:space-between; flex-wrap:wrap; color:var(--yuani-muted); font-size:13px; }
        .ym-timeline-tools b { color:var(--yuani-text); }
        .ym-timeline-tools button { min-height:34px; }
        .ym-timeline-rows { position:relative; --gutter:74px; padding:4px 4px 4px 0; }
        .ym-timeline-rows button { width:100%; display:grid; grid-template-columns:var(--gutter) 1fr;
          align-items:center; text-align:left; background:none; color:var(--yuani-text); line-height:1.3; font:inherit;
          font-size:12px; cursor:pointer; border:0; padding:0; min-height:38px; border-radius:4px; }
        .ym-timeline-rows button:focus-visible { outline:2px solid var(--yuani-primary); outline-offset:2px; }
        .ym-timeline-rows button > span { display:flex; align-items:center; height:20px;
          background:repeating-linear-gradient(90deg,var(--yuani-border) 0 1px,transparent 1px 10%) var(--yuani-canvas);
          border-radius:5px; }
        .ym-timeline-rows button i { height:14px; border-radius:4px; }
        .ym-timeline-rows button:is(:hover,:focus-visible) i { box-shadow:0 0 0 2px var(--yuani-surface),0 0 0 3px var(--yuani-primary); }
        .ym-timeline-rows > div { position:absolute; inset:3px 4px 3px var(--gutter); pointer-events:none; }
        .ym-timeline-rows > div > i { position:absolute; top:0; bottom:0; width:2px; background:var(--yuani-text); }
        .ym-timeline-rows > div > i::before { content:''; position:absolute; left:-3px; top:-1px; width:8px; height:8px;
          transform:rotate(45deg); border-radius:2px; background:inherit; }
      `}</style>
      <header>
        <strong style={{ fontSize: 16 }}>推送回执编排</strong>
        <label>
          <Switch
            checked={serial}
            onChange={(event) => {
              setSerial(event.target.checked)
              replay()
            }}
          />
          串行播放
        </label>
      </header>
      <Motion
        className="ym-timeline-stage"
        timeline={tracks}
        speed={slow ? 0.5 : 1}
        replayKey={run}
        progress={playing ? undefined : position}
        onProgress={seek}
        onFinish={() => {
          seek(1)
          play(false)
        }}
      >
        <div aria-hidden>
          <Send size={19} />
        </div>
        <div>新品发布周报</div>
        <div>
          <b>12,480</b>
          <small>位订阅者</small>
        </div>
        <div>
          <Check size={15} strokeWidth={3} aria-hidden />
          推送完成
        </div>
      </Motion>
      <div className="ym-timeline-tools">
        <span>
          <b>{elapsed}</b> / {length} ms
        </span>
        <Button variant="secondary" aria-label="半速播放" aria-pressed={slow} onClick={() => setSlow(!slow)}>
          {slow ? '0.5×' : '1×'}
        </Button>
      </div>
      <div className="ym-timeline-controls">
        <Button
          className="ym-timeline-play"
          aria-label={playing ? '暂停动画' : '播放动画'}
          onClick={() => (!playing && position >= 1 ? replay() : play(!playing))}
        >
          {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        </Button>
        <span>
          <Slider aria-label="编排进度" min={0} max={length} value={elapsed} onChange={jump} />
        </span>
        <Button className="ym-timeline-replay" variant="secondary" aria-label="重播动画" onClick={replay}>
          <RotateCcw size={16} aria-hidden />
        </Button>
      </div>
      <div className="ym-timeline-rows">
        {tracks.map(({ at, duration }, index) => (
          <button
            key={labels[index]}
            type="button"
            onClick={() => jump(at)}
            aria-label={labels[index] + ' · ' + at + ' ms'}
          >
            {labels[index]}
            <span>
              <i
                style={{
                  background: colors[index],
                  marginLeft: (at / length) * 100 + '%',
                  width: ((duration ?? 0) / length) * 100 + '%',
                }}
              />
            </span>
          </button>
        ))}
        <div aria-hidden>
          <i style={{ left: position * 100 + '%' }} />
        </div>
      </div>
      <small style={{ color: 'var(--yuani-muted)' }}>点击轨道定位起点，拖动滑杆查看每一帧。</small>
    </Card>
  )
}
