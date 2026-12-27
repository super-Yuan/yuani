import { useState } from 'react'
import { Newspaper, ArrowLeftRight } from 'lucide-react'
import { Card, Resizable, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

export default function NewsResize() {
  const [size, setSize] = useState({ width: 320, height: 256 })
  return (
    <Card style={{ ...stack, width: '100%', maxWidth: 460, boxSizing: 'border-box', marginInline: 'auto' }}>
      <style>{`
      .harbor-page{container-type:inline-size;padding:12px;color:#183949;background:#f9f6ea;min-height:100%;box-sizing:border-box}
      .harbor-kicker{display:flex;align-items:center;justify-content:space-between;font-size:11px;letter-spacing:1px;border-block:1px solid #183949;padding-block:5px}
      .harbor-kicker span::after{content:'单栏'}
      .harbor-story{display:grid;gap:12px;margin-top:12px}
      .harbor-story svg{display:block;width:100%;height:80px;border-radius:4px}
      .harbor-story strong{display:block;font-family:serif;letter-spacing:.07em;font-size:18px;margin-bottom:6px}
      .harbor-story p{font-size:13px;line-height:1.55;margin:0;letter-spacing:.02em}
      @container(max-width:174px){.harbor-story svg{height:56px}}
      @container(min-width:256px){
        .harbor-story{grid-template-columns:40% 1fr;gap:16px}
        .harbor-story svg{height:182px}
        .harbor-kicker span::after{content:'双栏'}
      }
      @media(prefers-reduced-motion:no-preference){
        .harbor-story svg{transition:height .28s var(--yuani-ease-out)}
        .harbor-story{animation:harbor-in .36s var(--yuani-ease-out)}
        @keyframes harbor-in{from{opacity:.4;translate:0 5px}}
      }
    `}</style>
      <div style={row}>
        <Newspaper size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>海港周刊</strong>
        <Button
          variant="secondary"
          onClick={() => setSize({ ...size, width: size.width >= 280 ? 172 : 352 })}
        >
          <ArrowLeftRight size={16} aria-hidden />
          {size.width >= 280 ? '收窄专栏' : '加宽专栏'}
        </Button>
      </div>
      <Resizable
        aria-label="专栏版面"
        axis="x"
        size={size}
        onChange={setSize}
        minWidth={164}
        defaultSize={{ width: 320, height: 256 }}
      >
        <div className="harbor-page" role="article">
          <div className="harbor-kicker">
            <b>HARBOR · 08</b>
            <span />
          </div>
          <div className="harbor-story">
            <svg
              viewBox="0 0 160 190"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="迎着晨光驶出港口的小帆船"
            >
              <rect width={160} height={190} fill="#afdbd6" />
              <circle cx={95} cy={72} r={37} fill="#f87941" />
              <path fill="#367585" d="M0 99Q45 96 88 110T160 83V190H0Z" />
              <path fill="#164d62" d="M0 105Q50 135 88 110T160 114V190H0Z" />
              <path fill="#fffae6" d="M83 42V120H42Z M90 70L117 120H90Z" />
              <path fill="#e67347" d="M35 125H126L115 134H46Z" />
              <path
                d="M0 148H48M61 151H136M93 167H160M52 177H110M15 161H67"
                stroke="#afdbd6"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <div>
              <strong>第一班渡船</strong>
              <p>清晨六点，码头的灯一盏盏熄了。先出发的是白帆，接着是装满鲜花的渡船。</p>
            </div>
          </div>
        </div>
      </Resizable>
      <small style={muted}>拖动右侧手柄，宽度达到 280 px 时图文分栏。窄屏下宽度随容器缩小。</small>
    </Card>
  )
}
