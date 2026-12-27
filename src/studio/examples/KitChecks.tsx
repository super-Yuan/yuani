import { useState } from 'react'
import { TentTree, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Progress, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const kit = ['帐篷', '睡袋', '手电筒', '餐具', '水壶', '登山杖']
const start = ['帐篷', '水壶']

export default function KitChecks() {
  const [packed, pack] = useState(start)
  const complete = packed.length === kit.length
  return (
    <Card style={stack}>
      <div style={row}>
        <TentTree size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>出行装备</strong>
        <Badge tone={complete ? 'success' : 'primary'}>{complete ? '整装待发' : '松林营地'}</Badge>
      </div>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .forest-kit>g{transform-origin:center bottom;transform-box:fill-box;transition:transform 400ms cubic-bezier(.18,.87,.31,1.2),opacity 260ms var(--yuani-ease-out)}
 .forest-kit>g[opacity="0"]{transform:translateY(7px) scale(.88)}
 }`}</style>
      <svg className="forest-kit" viewBox="0 0 396 126" width="100%" role="img" aria-label="松林露营地">
        <rect width="396" height="126" rx="14" fill="#d4e9f6" />
        <circle cx="310" cy="42" r="25" fill="#fff4b9" />
        <path fill="#9bbed1" d="M0 50L88 17L132 43L162 25L242 66L283 52L316 63L374 36L396 44V90H0Z" />
        <path fill="#fff" d="M63 26L88 17L112 31L89 25L83 30L82 26Z" />
        <path fill="#57837f" d="M0 55Q94 50 182 85Q280 52 396 58V111H0Z" />
        <path fill="#a8c77d" d="M0 90Q105 72 212 85Q315 66 396 86V112Q396 126 382 126H14Q0 126 0 112Z" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            transform={
              'translate(' +
              (i < 3 ? 18 + i * 18 : 313 + (i - 3) * 28) +
              ' ' +
              (i % 2 ? 93 : 84) +
              ')scale(' +
              (i % 2 ? 0.75 : 1) +
              ')'
            }
            fill="#245951"
            d="M-2 0V-8H-18L-8 -25H-15L-5 -45H-10L0 -66L10 -45H5L15 -25H8L18 -8H2V0Z"
          />
        ))}
        <g opacity={packed.includes('帐篷') ? 1 : 0}>
          <path d="M95 98L136 36H208L247 98Z" fill="#f2a244" />
          <path d="M95 98L136 36L177 98Z" fill="#ffdc84" />
          <path d="M110 98L136 55L162 98Z" fill="#774839" />
          <path d="M68 101L136 36M275 101L208 36" stroke="#6f6748" strokeWidth="1.5" />
        </g>
        <g opacity={packed.includes('睡袋') ? 1 : 0}>
          <rect x="83" y="92" width="47" height="20" rx="10" fill="#375880" />
          <circle cx="93" cy="102" r="8" fill="#79a3ce" />
          <path d="M110 93V111M118 93V111" stroke="#f3c960" strokeWidth="3" />
        </g>
        <g opacity={packed.includes('手电筒') ? 1 : 0}>
          <path d="M218 104L134 92V118Z" fill="#fff7b4" opacity=".84" />
          <path fill="#364859" d="M210 98L220 101H241V107H220L210 110Z" />
          <path d="M211 98V110" stroke="#ffdf75" strokeWidth="4" />
        </g>
        <g opacity={packed.includes('餐具') ? 1 : 0}>
          <path d="M254 93H297Q292 110 276 110T254 93" fill="#e68859" />
          <path d="M256 91H296M274 92L300 79" strokeWidth="3" stroke="#7a4039" />
        </g>
        <g opacity={packed.includes('水壶') ? 1 : 0}>
          <rect x="48" y="77" width="18" height="30" rx="6" fill="#256871" />
          <path d="M52 77H62M48 92H66" strokeWidth="6" stroke="#fff2ae" />
        </g>
        <g opacity={packed.includes('登山杖') ? 1 : 0} strokeLinecap="round">
          <path d="M323 110L303 53M306 110L323 53" strokeWidth="3" stroke="#455469" />
          <path d="M306 62L303 53M320 62L323 53" strokeWidth="6" stroke="#ee8847" />
        </g>
      </svg>
      <Progress
        value={packed.length}
        max={kit.length}
        aria-label="打包进度"
        tone={complete ? 'success' : 'primary'}
      />
      <Checkbox mode="group" aria-label="打包清单" options={kit} checkAll value={packed} onChange={pack} />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Typography variant="caption" tone="muted">
          {complete ? '全部装好了。' : '还有 ' + (kit.length - packed.length) + ' 件待打包'}
        </Typography>
        <Button
          variant="secondary"
          onClick={() => pack(start)}
          disabled={packed.length === start.length && start.every((s) => packed.includes(s))}
        >
          <RotateCcw size={15} aria-hidden />
          恢复清单
        </Button>
      </div>
    </Card>
  )
}
