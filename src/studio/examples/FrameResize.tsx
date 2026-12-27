import { useState, useId } from 'react'
import { Scan } from 'lucide-react'
import { Card, Resizable, Segmented, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { color: 'var(--yuani-muted)', fontSize: 13 }

const ratios: Record<string, number | undefined> = { 自由: undefined, '16∶9': 16 / 9, '1∶1': 1, '4∶5': 4 / 5 }
export default function FrameResize() {
  const [format, choose] = useState('自由')
  const [guides, show] = useState(true)
  const sky = useId()
  return (
    <Card style={{ ...stack, width: '100%', maxWidth: 460, boxSizing: 'border-box', marginInline: 'auto' }}>
      <style>{`
      .ridge-guides{position:absolute;inset:0;pointer-events:none;opacity:0;
        background:linear-gradient(90deg,#ffffff8c 1px,transparent 1px) center / calc(100% / 3) 100%,
          linear-gradient(#ffffff8c 1px,transparent 1px) center / 100% calc(100% / 3)}
      .ridge-guides[data-visible]{opacity:1}
      @media(prefers-reduced-motion:no-preference){
        .ridge-guides{transition:opacity .28s var(--yuani-ease-out)}
        .ridge-cloud{animation:ridge-drift 18s ease-in-out infinite alternate}
        @keyframes ridge-drift{to{translate:24px 0}}
      }
    `}</style>
      <div style={row}>
        <Scan size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>暮色山巅</strong>
        <label style={{ ...row, ...muted }}>
          三分线
          <Switch checked={guides} onChange={(e) => show(e.currentTarget.checked)} />
        </label>
      </div>
      <Segmented block options={Object.keys(ratios)} value={format} onChange={choose} aria-label="取景比例" />
      <Resizable
        aria-label="山景取景框"
        defaultSize={{ width: 332, height: 208 }}
        minWidth={128}
        minHeight={88}
        maxHeight={312}
        aspectRatio={ratios[format]}
      >
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 400 250"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label="雪山、落日与湖畔松林"
            style={{ display: 'block' }}
          >
            <defs>
              <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#807dbc" />
                <stop offset=".3" stopColor="#ffa48b" />
                <stop offset=".58" stopColor="#ffdb8c" />
                <stop offset=".69" stopColor="#f89c7c" />
                <stop offset="1" stopColor="#8c82a3" />
              </linearGradient>
            </defs>
            <path fill={'url(#' + sky + ')'} d="M0 0H400V250H0Z" />
            <circle fill="#fff2b5" cx="232" cy="80" r="34" />
            <g className="ridge-cloud" fill="#fff4cf" opacity=".66">
              <path d="M20 58h120l-16-5H90q-15-13-33 0H33ZM150 45h55l-15-4h-32Z M257 69h125l-31-4h-16q-14-9-27 0h-21Z" />
            </g>
            <path fill="#bd7390" d="M0 95l54-28 99 60 49-31 34 20 65-58 99 72V158H0Z" />
            <path
              fill="#745c92"
              d="M0 127L74 91 105 109 156 61 172 74 184 72 254 136 320 89 400 128V162H0Z"
            />
            <path
              fill="#ffe4c8"
              d="M116 99l40-38 16 13 12-2 38 35-35-15-6 5-22-22-14 14-8-2Z M281 76l20-18 38 28-30-12-8 4-4-8Z"
            />
            <path fill="#424878" d="M0 93L95 121 149 116 230 156 290 125 322 123 400 85V167H0Z" />
            <path
              fill="#2c355c"
              d="M0 121L48 124 96 147 156 156 198 173H0ZM400 108L368 119 330 150 296 152 256 171H400Z"
            />
            {Array.from({ length: 18 }, (_, i) => {
              const x = 222 + Math.cos(i * 7.8) * 13
              const y = 171 + i * 3.3
              return (
                <path
                  key={i}
                  d={'M' + x + ' ' + y + 'h' + (24 + Math.sin(i * 3.2) * 15)}
                  stroke="#ffe3a3"
                  strokeWidth={(i % 3) + 1}
                  strokeLinecap="round"
                />
              )
            })}
            <path d="M0 201Q93 198 165 229Q250 212 342 196L400 186V250H0Z" fill="#1b2948" />
            {Array.from({ length: 42 }, (_, i) => {
              const x = i * 10
              const y = 242 - Math.abs(i - 17) * 2
              const s = 0.16 + Math.abs(i - 19) * 0.028 + (i % 3) * 0.11
              return (
                <path
                  key={i}
                  fill="#1b2948"
                  transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}
                  d="M0-106L-14-69H-9L-22-44H-15L-27-12H-3V5H3V-12H27L15-44H22L9-69H14Z"
                />
              )
            })}
          </svg>
          <span aria-hidden className="ridge-guides" data-visible={guides || undefined} />
        </div>
      </Resizable>
      <small style={muted}>拖动右下角调整构图，双击手柄恢复初始取景尺寸。</small>
    </Card>
  )
}
