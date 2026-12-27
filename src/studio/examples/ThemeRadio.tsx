import { useId, useState } from 'react'
import { CalendarDays, CheckCircle2, Circle } from 'lucide-react'
import { Card, Radio } from '../../lib/Primitives.tsx'

const modes = ['浅色', '深色', '跟随系统']
export default function ThemeRadio() {
  const group = useId()
  const [mode, choose] = useState('浅色')
  return (
    <Card className="appearance-example">
      <style>{`
        .appearance-demo {
          --paper: var(--yuani-canvas); --ink: var(--yuani-text);
          --dim: var(--yuani-muted); --accent: var(--yuani-primary);
          margin-top: 14px; padding: 16px; border-radius: var(--yuani-radius-md);
          background-color: var(--paper); color: var(--ink);
        }
        .appearance-demo[data-mode="深色"] {
          --paper: #1a243a; --ink: #f4f7ff; --dim: #b6c0d5; --accent: #94b6ff;
        }
        @media (prefers-color-scheme: dark) {
          .appearance-demo[data-mode="跟随系统"] {
            --paper: #1a243a; --ink: #f4f7ff; --dim: #b6c0d5; --accent: #94b6ff;
          }
        }
        .appearance-demo > div, .appearance-example label {
          display: flex; align-items: center; gap: 8px; min-height: 32px;
        }
        .appearance-demo > div:first-child { margin-bottom: 8px; color: var(--dim); font-size: var(--yuani-text-sm); }
        .appearance-demo svg { color: var(--accent); }
        .appearance-example label { cursor: pointer; min-height: 40px; }
        .appearance-example [role=radiogroup] { display:flex; gap: 0 20px; flex-wrap:wrap; margin-top: 10px; }
        @media (prefers-reduced-motion: no-preference) {
          .appearance-demo, .appearance-demo > div, .appearance-demo svg {
            transition: background-color var(--yuani-duration-slow), color var(--yuani-duration-base);
          }
        }
      `}</style>
      <strong id={group} style={{ fontSize: 16 }}>
        外观模式
      </strong>
      <div className="appearance-demo" data-mode={mode}>
        <div>
          <CalendarDays size={16} aria-hidden />
          今日待办
        </div>
        <div>
          <CheckCircle2 size={17} aria-label="已完成" role="img" />
          整理调研笔记
        </div>
        <div>
          <Circle size={17} aria-label="待办" role="img" />
          补充原型交互说明
        </div>
      </div>
      <div role="radiogroup" aria-labelledby={group}>
        {modes.map((item) => (
          <label key={item}>
            <Radio name={group} value={item} checked={mode === item} onChange={() => choose(item)} />
            {item}
          </label>
        ))}
      </div>
    </Card>
  )
}
