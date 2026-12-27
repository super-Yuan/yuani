import { useState } from 'react'
import { ArrowDownToLine, ArrowUpToLine, RotateCcw } from 'lucide-react'
import { Button, Card, Motion } from '../../lib/Primitives.tsx'

const checks = [
  { id: 'UI-104', title: '核对移动端间距' },
  { id: 'QA-212', title: '回归测试登录流程' },
  { id: 'DOC-086', title: '补充版本说明' },
]

export default function MotionList() {
  const [items, setItems] = useState(checks)
  const [run, setRun] = useState(0)
  return (
    <Card className="ym-list">
      <style>{`
        .ym-list > header { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: space-between; margin-bottom: 16px; }
        .ym-list-tasks { display: grid; gap: 10px; grid-template-columns: minmax(0,1fr); }
        .ym-list-tasks > div { display: flex; align-items: center; gap: 12px; padding: 10px 12px;
          border: 1px solid var(--yuani-border); border-radius: var(--yuani-radius-md); background: var(--yuani-surface); }
        .ym-list-tasks > div:first-child { background: var(--yuani-primary-soft);
          border-color: color-mix(in srgb, var(--yuani-primary) 35%, transparent); }
        .ym-list-tasks b { font-size: 18px; color: var(--yuani-muted); font-variant-numeric: tabular-nums; }
        .ym-list-tasks > div:first-child b { color: var(--yuani-primary); }
        .ym-list-tasks small { display: block; font-size: 12px; margin-bottom: 3px; color: var(--yuani-muted); }
        .ym-list-tasks button { margin-left: auto; flex-shrink: 0; width: 38px; padding: 0; }
        @media (prefers-reduced-motion: no-preference) {
          .ym-list-tasks > div { transition: background-color var(--yuani-duration-base), border-color var(--yuani-duration-base); }
        }
      `}</style>
      <header>
        <strong style={{ fontSize: 16 }}>上线检查任务</strong>
        <Button
          variant="secondary"
          icon={<RotateCcw size={15} aria-hidden />}
          onClick={() => setRun(run + 1)}
        >
          依次入场
        </Button>
      </header>
      <Motion className="ym-list-tasks" layout stagger={95} duration={420} preset="slide" replayKey={run}>
        {items.map((item, index) => (
          <div key={item.id}>
            <b aria-hidden>0{index + 1}</b>
            <div>
              <small>{item.id}</small>
              {item.title}
            </div>
            <Button
              variant="secondary"
              aria-label={(index === 0 ? '移至末尾' : '置于首位') + ' · ' + item.title}
              title={index === 0 ? '移至末尾' : '置于首位'}
              onClick={() => {
                const others = items.filter((task) => task.id !== item.id)
                setItems(index === 0 ? [...others, item] : [item, ...others])
              }}
            >
              {index === 0 ? (
                <ArrowDownToLine size={16} aria-hidden />
              ) : (
                <ArrowUpToLine size={16} aria-hidden />
              )}
            </Button>
          </div>
        ))}
      </Motion>
      <div role="status" style={{ marginTop: 14, color: 'var(--yuani-muted)', fontSize: 13 }}>
        优先处理 · {items[0].title}
      </div>
    </Card>
  )
}
