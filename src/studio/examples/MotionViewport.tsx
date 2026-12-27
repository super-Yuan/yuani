import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, FileCheck2, Flag, Layers, PenTool, Rocket, ScanSearch } from 'lucide-react'
import { Button, Card, Motion, Switch } from '../../lib/Primitives.tsx'

const stages = [
  { day: '04.07', name: '需求访谈', detail: '梳理使用场景', icon: ScanSearch },
  { day: '04.09', name: '交互原型', detail: '串联关键流程', icon: Layers },
  { day: '04.12', name: '视觉定稿', detail: '交付设计规范', icon: PenTool },
  { day: '04.16', name: '体验验收', detail: '复核键盘操作', icon: FileCheck2 },
  { day: '04.18', name: '分批发布', detail: '观察首批反馈', icon: Rocket },
  { day: '04.25', name: '项目复盘', detail: '确定下轮目标', icon: Flag },
]

export default function MotionViewport() {
  const viewport = useRef<HTMLDivElement>(null)
  const [repeat, setRepeat] = useState(true)
  const [edge, setEdge] = useState('top')

  function move(direction: number) {
    const node = viewport.current
    if (node) node.scrollBy({ top: direction * node.clientHeight * 0.85 })
  }

  return (
    <Card className="ym-viewport">
      <style>{`
        .ym-viewport > header, .ym-viewport > label { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .ym-viewport > header strong { font-size: 16px; margin-right: auto; }
        .ym-viewport > header button { padding: 0; width: 38px; }
        .ym-viewport > label { justify-content: space-between; cursor: pointer; }
        .ym-viewport-track { height: 222px; padding: 4px 12px; overflow-y: auto; overscroll-behavior: contain;
          background: var(--yuani-canvas); border-radius: var(--yuani-radius-md); margin: 14px 0; }
        .ym-viewport-track:focus-visible { outline: 2px solid var(--yuani-primary); outline-offset: 3px; }
        .ym-viewport-track > section { position: relative; padding: 6px 0 6px 22px; }
        .ym-viewport-track > section::before { content: ''; position: absolute; left: 5px; inset-block: 0; width: 1px; background: var(--yuani-border); }
        .ym-viewport-track > section:first-child::before { top: 50%; }
        .ym-viewport-track > section:last-child::before { bottom: 50%; }
        .ym-viewport-item { display: flex; align-items: center; position: relative; gap: 12px; min-height: 82px; padding: 12px;
          background: var(--yuani-surface); border: 1px solid var(--yuani-border); border-radius: var(--yuani-radius-md); }
        .ym-viewport-item::before { content: ''; position: absolute; left: -22px; width: 8px; height: 8px; border-radius: 50%;
          background: var(--yuani-primary); box-shadow: 0 0 0 4px var(--yuani-primary-soft); }
        .ym-viewport-item > span { flex-shrink: 0; display: grid; gap: 5px; justify-items: center; color: var(--yuani-primary);
          font-size: 12px; font-variant-numeric: tabular-nums; }
        .ym-viewport-item small { display: block; color: var(--yuani-muted); font-size: 12px; margin-top: 4px; }
        @media (prefers-reduced-motion: no-preference) {
          .ym-viewport-track { scroll-behavior: smooth; }
        }
      `}</style>
      <header>
        <strong>项目里程碑</strong>
        <Button variant="secondary" aria-label="向上滚动" onClick={() => move(-1)} disabled={edge === 'top'}>
          <ArrowUp size={16} aria-hidden />
        </Button>
        <Button
          variant="secondary"
          aria-label="向下滚动"
          onClick={() => move(1)}
          disabled={edge === 'bottom'}
        >
          <ArrowDown size={16} aria-hidden />
        </Button>
      </header>
      <div
        className="ym-viewport-track"
        ref={viewport}
        tabIndex={0}
        role="region"
        aria-label="项目里程碑"
        onScroll={({ currentTarget: node }) => {
          setEdge(
            node.scrollTop < 1
              ? 'top'
              : node.scrollTop + node.clientHeight >= node.scrollHeight - 1
                ? 'bottom'
                : 'middle',
          )
        }}
      >
        {stages.map(({ day, name, detail, icon: Icon }) => (
          <section key={day}>
            <Motion trigger="inView" once={!repeat} preset="rise" duration={440}>
              <div className="ym-viewport-item">
                <span>
                  <Icon size={19} aria-hidden />
                  {day}
                </span>
                <div>
                  <strong>{name}</strong>
                  <small>{detail}</small>
                </div>
              </div>
            </Motion>
          </section>
        ))}
      </div>
      <label>
        每次进入视口时播放
        <Switch checked={repeat} onChange={(e) => setRepeat(e.currentTarget.checked)} />
      </label>
    </Card>
  )
}
