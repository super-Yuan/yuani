import { useId, useState } from 'react'
import { Check } from 'lucide-react'
import { Card } from '../../lib/Primitives.tsx'

const layouts = ['列表', '网格', '看板']
export default function LayoutChoice() {
  const group = useId()
  const [selected, select] = useState(1)
  return (
    <fieldset style={{ border: 0, minWidth: 0, padding: 0, margin: 0 }}>
      <legend style={{ padding: 0, marginBottom: 16, fontSize: 16, fontWeight: 600 }}>工作区布局</legend>
      <style>{`
      .layout-option {position:relative; cursor:pointer; min-width:0}
      .layout-option input {position:absolute;width:1px;height:1px;opacity:0}
      .layout-option input:focus-visible + div {outline:2px solid var(--yuani-primary);outline-offset:3px}
      .layout-option input:checked + div {color:var(--yuani-primary);border-color:currentColor;box-shadow:0 0 0 1px}
      @media (prefers-reduced-motion:no-preference) {
        .layout-option > div {transition:box-shadow .22s,color .22s,transform .22s var(--yuani-ease-out)}
        .layout-option:hover > div {transform:translateY(-3px)}
        .layout-option:active > div {transform:scale(.98)}
      }
    `}</style>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 12 }}>
        {layouts.map((name, i) => (
          <label key={name} className="layout-option">
            <input
              type="radio"
              name={group}
              value={name}
              checked={selected === i}
              onChange={() => select(i)}
            />
            <Card style={{ padding: '14px 9px', textAlign: 'center' }}>
              <div
                aria-hidden
                style={{
                  height: 72,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(' + (i + 1) + ',1fr)',
                  gap: 5,
                  marginBottom: 16,
                }}
              >
                {Array.from({ length: [4, 6, 3][i] }, (_, n) => (
                  <div
                    key={n}
                    style={{
                      background: 'currentColor',
                      borderRadius: 4,
                      opacity: selected === i ? 0.36 : 0.12,
                      height: i === 2 ? [90, 66, 80][n] + '%' : '100%',
                    }}
                  />
                ))}
              </div>
              <span style={{ display: 'flex', gap: 4, justifyContent: 'center', alignItems: 'center' }}>
                {name}
                {i === selected && <Check size={14} aria-hidden />}
              </span>
            </Card>
          </label>
        ))}
      </div>
      <div role="status" style={{ marginTop: 18, color: 'var(--yuani-muted)', fontSize: 13 }}>
        {
          [
            '按行展示任务，方便比较截止日期和负责人。',
            '以封面为主，适合浏览视觉素材。',
            '按当前进度分列，方便跟踪任务流转。',
          ][selected]
        }
      </div>
    </fieldset>
  )
}
