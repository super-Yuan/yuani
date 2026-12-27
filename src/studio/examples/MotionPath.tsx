import { useState } from 'react'
import { Pause, Plane, Play, RotateCcw } from 'lucide-react'
import { Button, Card, Motion, Segmented, Slider, Switch } from '../../lib/Primitives.tsx'

const routes = [
  { label: '绕行', value: 'detour', path: 'M0 0 C46 -138 102 95 150 -35 Q171 -94 200 -40' },
  { label: '直航', value: 'direct', path: 'M0 0 L200 -40' },
]

export default function MotionPath() {
  const [route, select] = useState('detour')
  const [rotate, turn] = useState(true)
  const [progress, seek] = useState(0.42)
  const [playing, play] = useState(false)
  const [run, restart] = useState(0)
  const path = (routes.find((item) => item.value === route) ?? routes[0]).path
  const percent = Math.round(progress * 100)
  function replay() {
    seek(0)
    restart(run + 1)
    play(true)
  }
  return (
    <Card className="ym-path">
      <style>{`
        .ym-path { display:grid; gap:16px; grid-template-columns:minmax(0,1fr); container-type:inline-size; }
        .ym-path header, .ym-path label, .ym-path-controls { display:flex; gap:10px; align-items:center; }
        .ym-path header, .ym-path label { justify-content:space-between; flex-wrap:wrap; }
        .ym-path label { font-size:13px; cursor:pointer; }
        .ym-path header b { color:var(--yuani-primary); font-variant-numeric:tabular-nums; }
        .ym-path-map { overflow:hidden; position:relative; height:194px; border-radius:var(--yuani-radius-lg);
          background:radial-gradient(circle at 18% 20%,var(--yuani-primary-soft),transparent 62%),var(--yuani-canvas);
          color:var(--yuani-primary); }
        .ym-path-route { height:100%; position:relative; }
        .ym-path-route > svg { position:absolute; left:calc(50% - 130px); top:0; height:194px; width:260px; overflow:visible; }
        @container (max-width:248px) { .ym-path-route { scale:.82; } }
        @container (max-width:205px) { .ym-path-route { scale:.7; } }
        .ym-path-jet { position:absolute; display:grid; place-items:center; top:100px; left:calc(50% - 117px);
          width:34px; height:34px; color:var(--yuani-on-primary); background:var(--yuani-primary);
          border-radius:50%; box-shadow:0 0 0 5px color-mix(in srgb,var(--yuani-primary) 14%,transparent),0 4px 9px #285dea33; }
        .ym-path-controls > button { flex:none; width:38px; padding:0; }
        .ym-path-controls .yuani-slider-grip, .ym-path-controls .yuani-slider-fill {
          transition-property: scale, border-width, box-shadow, background-color !important; }
        .ym-path-controls > div { flex:1; min-width:0; }
      `}</style>
      <header>
        <strong style={{ fontSize: 16 }}>航线追踪</strong>
        <b>{percent}%</b>
      </header>
      <Segmented
        block
        aria-label="飞行路线"
        value={route}
        options={routes}
        onChange={(next) => {
          select(next)
          replay()
        }}
      />
      <div className="ym-path-map" aria-hidden>
        <div className="ym-path-route">
          <svg viewBox="0 0 260 194" fill="none">
            <g stroke="currentColor" opacity=".11">
              {[20, 43, 66, 89, 112, 135, 158, 181].map((y) => (
                <path key={y} d={'M0 ' + y + ' H260'} strokeDasharray="2 6" />
              ))}
              {[30, 230].map((x) =>
                [26, 46, 66].map((r) => <circle key={x + '-' + r} cx={x} cy={x === 30 ? 117 : 77} r={r} />),
              )}
            </g>
            <g transform="translate(30 117)" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d={path} opacity=".36" strokeDasharray="3 6" />
              <path d={path} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - progress} />
              <circle cx="0" cy="0" r="5" fill="var(--yuani-surface)" />
              <circle cx="200" cy="-40" r="5" fill="var(--yuani-surface)" />
            </g>
            <g fill="var(--yuani-muted)" fontSize="12" fontWeight="600" textAnchor="middle">
              <text x="30" y="157">
                SZX
              </text>
              <text x="230" y="117">
                HGH
              </text>
            </g>
          </svg>
          <Motion
            className="ym-path-jet"
            path={path}
            rotateAlongPath={rotate}
            duration={3200}
            replayKey={run}
            progress={playing ? undefined : progress}
            easing="linear"
            onProgress={seek}
            onFinish={() => {
              seek(1)
              play(false)
            }}
          >
            <Plane size={19} style={{ transform: 'rotate(45deg)' }} />
          </Motion>
        </div>
      </div>
      <div className="ym-path-controls">
        <Button
          aria-label={playing ? '暂停动画' : '播放动画'}
          onClick={() => (!playing && progress >= 1 ? replay() : play(!playing))}
        >
          {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        </Button>
        <div>
          <Slider
            aria-label="航线进度"
            min={0}
            max={100}
            value={percent}
            onChange={(value) => {
              play(false)
              seek(value / 100)
            }}
          />
        </div>
        <Button className="ym-path-replay" variant="secondary" aria-label="重播动画" onClick={replay}>
          <RotateCcw size={16} aria-hidden />
        </Button>
      </div>
      <label>
        沿航线自动转向
        <Switch
          checked={rotate}
          onChange={(e) => {
            turn(e.target.checked)
            if (playing) play(false)
          }}
        />
      </label>
    </Card>
  )
}
