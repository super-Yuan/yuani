import { useRef, useState } from 'react'
import { Mountain } from 'lucide-react'
import { Button, Card, Motion } from '../../lib/Primitives.tsx'

const stops = [
  ['起步', '从松林出发，沿石阶向东。'],
  ['云岭', '跨过山脊，薄雾从脚下散开。'],
  ['日出', '抵达山顶，第一束光越过群峰。'],
]

export default function MotionScroll() {
  const viewport = useRef<HTMLDivElement>(null)
  const [progress, update] = useState(0)
  const current = Math.round(progress * 2)
  const percent = Math.round(progress * 100)
  return (
    <Card className="ym-scroll">
      <style>{`
        .ym-scroll { display:grid; gap:14px; grid-template-columns:minmax(0,1fr); }
        .ym-scroll header, .ym-scroll-nav { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
        .ym-scroll header svg, .ym-scroll-progress { color:var(--yuani-primary); }
        .ym-scroll-progress { margin-left:auto; font-variant-numeric:tabular-nums; }
        .ym-scroll-pane { height:260px; overflow-y:auto; overscroll-behavior:contain;
          background:var(--yuani-canvas); border-radius:var(--yuani-radius-lg); }
        .ym-scroll-pane:focus-visible { outline:2px solid var(--yuani-primary); outline-offset:3px; }
        .ym-scroll-scene { position:sticky; top:0; z-index:1; height:144px; overflow:hidden;
          background:linear-gradient(to bottom,#5963c8,#b8a2f4 48%,#ffbba8); }
        .ym-scroll-glow { position:absolute; inset:0; background:linear-gradient(#77c5f4,#fee3bc 62%,#ffca8c); }
        .ym-scroll-sun { position:absolute; top:34px; left:calc(50% - 22px); width:44px; height:44px;
          border-radius:50%; background:#fff9de; box-shadow:0 0 0 9px #fffde123,0 0 33px 16px #fff6d38c; }
        .ym-scroll-scene svg { position:absolute; bottom:0; display:block; }
        .ym-scroll-step { min-height:116px; padding:14px 16px; display:grid; gap:4px; align-content:center; }
        .ym-scroll-step span { font-size:13px; color:var(--yuani-muted); line-height:1.6; }
        .ym-scroll-step b { font-variant-numeric:tabular-nums; color:var(--yuani-primary); margin-right:8px; }
        .ym-scroll-nav button { flex:1; min-width:66px; padding:0 9px; }
        .ym-scroll small { line-height:1.5; color:var(--yuani-muted); }
      `}</style>
      <header>
        <Mountain size={18} aria-hidden />
        <strong style={{ fontSize: 16 }}>山间日出</strong>
        <b className="ym-scroll-progress">{percent}%</b>
      </header>
      <div className="ym-scroll-pane" ref={viewport} role="region" aria-label="登山游记" tabIndex={0}>
        <div className="ym-scroll-scene" aria-hidden>
          <Motion
            className="ym-scroll-glow"
            scroll={{ start: 0.16, end: 0.92 }}
            frames={[{ opacity: 0 }, { opacity: 1 }]}
            easing="linear"
          />
          <Motion
            className="ym-scroll-sun"
            scroll
            frames={[
              { y: 94, x: -36 },
              { x: 18, y: -5 },
            ]}
            easing="linear"
            onProgress={update}
          />
          <svg viewBox="0 0 320 110" preserveAspectRatio="none" width="100%" height="110">
            <path fill="#8a86cc" d="M0 55 30 26 65 60 108 27 164 69 235 38 246 44 277 15 320 47V110H0Z" />
            <path fill="#605fa6" d="M0 17 60 58 85 51 127 78 181 64 212 30 256 59 320 21V110H0Z" />
            <path fill="#3d458b" d="M0 46 61 80 108 69 171 88 223 62 250 68 320 28V110H0Z" />
            <path fill="#252e67" d="M0 61 75 97 146 88 186 98 252 84 320 66V110H0Z" />
          </svg>
        </div>
        {stops.map(([name, detail], i) => (
          <div key={name} className="ym-scroll-step">
            <strong>
              <b>0{i + 1}</b>
              {name}
            </strong>
            <span>{detail}</span>
          </div>
        ))}
      </div>
      <div className="ym-scroll-nav">
        {stops.map(([name], i) => (
          <Button
            key={name}
            variant={i === current ? 'primary' : 'secondary'}
            aria-pressed={i === current}
            onClick={() => {
              const node = viewport.current
              if (node) node.scrollTop = ((node.scrollHeight - node.clientHeight) * i) / 2
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <small>滚动游记或选择章节，观察太阳和天空的变化。</small>
    </Card>
  )
}
