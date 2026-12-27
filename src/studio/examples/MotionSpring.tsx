import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button, Card, Motion, Slider } from '../../lib/Primitives.tsx'

const modes = [
  { title: '轻快', mass: 0.7, stiffness: 260, damping: 12 },
  { title: '柔和', mass: 1, stiffness: 170, damping: 18 },
  { title: '沉稳', mass: 2, stiffness: 120, damping: 34 },
]

export default function MotionSpring() {
  const [physics, setPhysics] = useState(modes[1])
  const [run, restart] = useState(0)
  const { mass, stiffness, damping } = physics
  const ratio = damping / (2 * Math.sqrt(stiffness * mass))
  const regime = ratio < 1 ? '欠阻尼' : ratio === 1 ? '临界阻尼' : '过阻尼'
  const controls = [
    { key: 'mass', title: '滑块质量', min: 0.5, max: 3, step: 0.1 },
    { key: 'stiffness', title: '刚度', min: 60, max: 320, step: 10 },
    { key: 'damping', title: '阻尼', min: 6, max: 44, step: 1 },
  ] as const
  return (
    <Card className="ym-spring">
      <style>{`
        .ym-spring { display:grid; gap:16px; grid-template-columns:minmax(0,1fr); font-variant-numeric:tabular-nums; }
        .ym-spring header, .ym-spring-modes { display:flex; flex-wrap:wrap; gap:8px; align-items:center; }
        .ym-spring header { justify-content:space-between; }
        .ym-spring header small { color:var(--yuani-muted); }
        .ym-spring-scene { position:relative; height:140px; overflow:hidden; border-radius:var(--yuani-radius-lg);
          background:radial-gradient(var(--yuani-border) 1px,transparent 1px) center/14px 14px var(--yuani-canvas); }
        .ym-spring-anchor { width:48px; height:48px; border:1px dashed var(--yuani-primary); border-radius:50%;
          position:absolute; left:calc(50% - 24px); top:46px; }
        .ym-spring-guide { position:absolute; top:18px; bottom:18px; left:50%; border-left:1px solid var(--yuani-border); }
        .ym-spring-platform { position:absolute; height:4px; border-radius:2px; top:68px; left:10%; right:10%;
          background:var(--yuani-border); }
        .ym-spring-puck { position:absolute; left:calc(50% - 18px); top:52px; width:36px; height:36px;
          background:radial-gradient(circle at 30% 23%,#c2f7ff 0%,#6fa7ff 17%,#275eee 55%,#4121c6 85%,#8c75ff);
          border-radius:50%; box-shadow:0 7px 11px -4px #275dea7a,inset 0 -3px 3px #b1d2ff96; }
        .ym-spring-modes button { flex:1; padding:0 8px; min-width:68px; }
        .ym-spring-controls { display:grid; align-items:center; gap:12px; font-size:13px;
          grid-template-columns:76px minmax(0,1fr) 4ch; }
        .ym-spring-controls b { text-align:right; white-space:nowrap; }
      `}</style>
      <header>
        <strong style={{ fontSize: 16 }}>弹簧实验</strong>
        <small>
          {regime} · ζ {ratio.toFixed(2)}
        </small>
      </header>
      <div className="ym-spring-scene" aria-hidden>
        <div className="ym-spring-guide" />
        <div className="ym-spring-platform" />
        <div className="ym-spring-anchor" />
        <Motion
          className="ym-spring-puck"
          frames={[{ x: -90 }, { x: 0 }]}
          spring={{ mass, stiffness, damping }}
          replayKey={run}
        />
      </div>
      <div className="ym-spring-modes">
        {modes.map((mode) => {
          const active = mode.mass === mass && mode.stiffness === stiffness && mode.damping === damping
          return (
            <Button
              key={mode.title}
              variant={active ? 'primary' : 'secondary'}
              aria-pressed={active}
              onClick={() => {
                setPhysics(mode)
                restart(run + 1)
              }}
            >
              {mode.title}
            </Button>
          )
        })}
      </div>
      <div style={{ display: 'grid', gap: 10 }}>
        {controls.map(({ key, title, min, max, step }) => (
          <div className="ym-spring-controls" key={key}>
            <span>{title}</span>
            <Slider
              min={min}
              max={max}
              step={step}
              aria-label={title}
              value={physics[key]}
              onChange={(value) => setPhysics({ ...physics, [key]: value })}
            />
            <b>{key === 'mass' ? mass.toFixed(1) : physics[key]}</b>
          </div>
        ))}
      </div>
      <Button
        className="ym-spring-launch"
        icon={<RotateCcw size={16} aria-hidden />}
        onClick={() => restart(run + 1)}
      >
        释放弹簧
      </Button>
    </Card>
  )
}
