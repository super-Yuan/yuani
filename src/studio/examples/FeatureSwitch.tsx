import { useState } from 'react'
import { BookOpen, Highlighter, Type } from 'lucide-react'
import { Card, Switch } from '../../lib/Primitives.tsx'

export default function FeatureSwitch() {
  const [large, setLarge] = useState(false)
  const [mark, setMark] = useState(true)
  return (
    <Card className="reading-prefs">
      <style>{`
        .reading-prefs > div, .reading-prefs label {
          display: flex; gap: 10px; align-items: center;
        }
        .reading-prefs label { min-height: 46px; cursor: pointer; }
        .reading-prefs label input { margin-left: auto; }
        .reading-prefs label svg { color: var(--yuani-muted); }
        .reading-prefs > p {
          margin: 16px 0 12px; line-height: 1.9; padding: 14px 16px;
          border-radius: var(--yuani-radius-md); background: var(--yuani-canvas);
        }
        .reading-prefs mark { color: inherit; background: linear-gradient(
          color-mix(in srgb, var(--yuani-warning) 34%, transparent) 0 0) left bottom no-repeat;
        }
        @media (prefers-reduced-motion: no-preference) {
          .reading-prefs > p { transition: font-size var(--yuani-duration-base) var(--yuani-ease-out); }
          .reading-prefs mark { transition: background-size var(--yuani-duration-slow) var(--yuani-ease-out); }
        }
      `}</style>
      <div>
        <BookOpen size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16 }}>阅读偏好</strong>
      </div>
      <p style={{ fontSize: large ? 18 : 14 }}>
        写下今天最想完成的一件事。把它拆成
        <mark style={{ backgroundSize: mark ? '100% 55%' : '0% 55%' }}>可以立刻行动的小步骤</mark>
        ，再为第一步留出一段安静的时间。
      </p>
      <label>
        <Type size={17} aria-hidden />
        大字号
        <Switch checked={large} onChange={(e) => setLarge(e.currentTarget.checked)} />
      </label>
      <label>
        <Highlighter size={17} aria-hidden />
        重点标注
        <Switch checked={mark} onChange={(e) => setMark(e.currentTarget.checked)} />
      </label>
    </Card>
  )
}
