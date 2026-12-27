import { useState } from 'react'
import { Bell, Check, Mail } from 'lucide-react'
import { Card, Motion } from '../../lib/Primitives.tsx'

const channels = [
  { id: 'email', title: '邮件摘要', detail: '每天 09:00', icon: Mail },
  { id: 'push', title: '应用推送', detail: '实时送达', icon: Bell },
]

export default function MotionGesture() {
  const [selected, setSelected] = useState(['email'])
  return (
    <Card className="ym-gesture">
      <style>{`
        .ym-gesture > header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
        .ym-gesture-options { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 126px), 1fr)); }
        .ym-gesture-options button { position: relative; display: grid; justify-items: start; gap: 5px; text-align: left;
          cursor: pointer; width: 100%; min-height: 132px; padding: 14px; color: var(--yuani-text); font: inherit;
          background: var(--yuani-surface); border: 1px solid var(--yuani-border); border-radius: var(--yuani-radius-lg); }
        .ym-gesture-options button[aria-pressed=true] { border-color: var(--yuani-primary); background: var(--yuani-primary-soft); }
        .ym-gesture-options button:is(:hover, :focus-visible) { box-shadow: 0 8px 16px -8px color-mix(in srgb, var(--yuani-primary) 30%, transparent); }
        .ym-gesture-options button:focus-visible { outline: 2px solid var(--yuani-primary); outline-offset: 3px; }
        .ym-gesture-options small { color: var(--yuani-muted); font-size: 12px; }
        .ym-gesture-icon { display: grid; place-items: center; width: 36px; height: 36px; margin-bottom: 6px; color: var(--yuani-primary);
          background: var(--yuani-canvas); border: 1px solid var(--yuani-border); border-radius: var(--yuani-radius-md); }
        .ym-gesture-press { position: relative; }
        .ym-gesture-check:not([hidden]) { position: absolute; top: 12px; right: 12px; border-radius: 50%; display: grid; padding: 3px; pointer-events: none;
          background: var(--yuani-primary); color: var(--yuani-on-primary); }
        @media (prefers-reduced-motion: no-preference) {
          .ym-gesture-options button { transition: background-color 180ms, border-color 180ms, box-shadow 200ms; }
        }
      `}</style>
      <header>
        <strong style={{ fontSize: 16 }}>订阅渠道</strong>
        <span role="status" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          已选 {selected.length} / {channels.length}
        </span>
      </header>
      <div className="ym-gesture-options">
        {channels.map(({ id, title, detail, icon: Icon }) => {
          const active = selected.includes(id)
          return (
            <Motion key={id} trigger="hover" duration={220}>
              <Motion className="ym-gesture-press" trigger="press" duration={140}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setSelected(active ? selected.filter((item) => item !== id) : [...selected, id])
                  }
                >
                  <span className="ym-gesture-icon">
                    <Icon size={19} aria-hidden />
                  </span>
                  <strong>{title}</strong>
                  <small>{detail}</small>
                </button>
                <Motion
                  className="ym-gesture-check"
                  show={active}
                  preset="pop"
                  duration={280}
                  exitDuration={140}
                >
                  <Check size={14} strokeWidth={3} aria-hidden />
                </Motion>
              </Motion>
            </Motion>
          )
        })}
      </div>
    </Card>
  )
}
