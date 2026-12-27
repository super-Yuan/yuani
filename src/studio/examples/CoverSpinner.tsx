import { useEffect, useState } from 'react'
import { Palette, RefreshCw } from 'lucide-react'
import { Card, Button, Spinner, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const covers = [
  ['湖上日出', '#ffdba7', '#f89666', '#2e96aa', '#1b5e83'],
  ['晴日海湾', '#a5ebff', '#ffda76', '#428ecb', '#25519b'],
  ['山间月夜', '#2e427c', '#fff8d1', '#786cb3', '#252f60'],
]
export default function CoverSpinner() {
  const [index, select] = useState(0),
    [style, choose] = useState('圆环'),
    [busy, start] = useState(false)
  const [title, sky, sun, hill, water] = covers[index]
  const type = style === '圆环' ? 'ring' : style === '圆点' ? 'dots' : 'bars'
  useEffect(() => {
    if (!busy) return
    const id = setTimeout(() => {
      select((i) => (i + 1) % covers.length)
      start(false)
    }, 1650)
    return () => clearTimeout(id)
  }, [busy])
  return (
    <Card style={stack}>
      <div style={row}>
        <Palette size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>封面工坊</strong>
        <Spinner size={20} variant={type} aria-label="动画预览" />
      </div>
      <Segmented
        block
        aria-label="动画样式"
        options={['圆环', '圆点', '音波']}
        value={style}
        onChange={choose}
      />
      <style>{`
 .render-sky{position:relative;isolation:isolate;overflow:hidden;border-radius:12px}
 .render-sky>svg{display:block}
 .render-sky-cover{position:absolute;inset:0;display:grid;place-items:center;background:#10234c80;backdrop-filter:blur(5px);color:white}
 @media(prefers-reduced-motion:no-preference){
 .render-sky>svg{animation:render-sky-in .6s var(--yuani-ease-out)}
 .render-sky-cover{animation:render-sky-cover-in .26s var(--yuani-ease-out)}
 @keyframes render-sky-in{from{scale:1.09;opacity:.6}}
 @keyframes render-sky-cover-in{from{opacity:0}}
 }
 `}</style>
      <div className="render-sky">
        <svg key={index} viewBox="0 0 416 174" width="100%" role="img" aria-label={title}>
          <rect width="416" height="174" fill={sky} />
          <circle cx={278 - index * 44} cy="67" r="44" fill={sun} />
          <path fill={hill} d="M0 70Q60 28 148 78T302 75T416 69V124H0Z" />
          <path fill={water} d="M0 44Q94 106 158 100T310 94T416 53V174H0Z" />
          <path fill={sky} d="M0 100H416V108Q231 173 0 113Z" opacity=".65" />
          <path fill={sun} d="M206 103h108l-26 3h-36l9 5h37l-55 1 6-5Zm62 14h-28l17 2h24Z" />
          <path fill="#fff" d="M135 73v44h-27Zm5 9 17 35h-17ZM103 121h62l-7 7h-47Z" />
          <path
            stroke={water}
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            d="M172 37q8-4 14 3 6-10 16-8m3 16q6-4 11 2 4-7 12-6"
          />
        </svg>
        {busy && (
          <div className="render-sky-cover">
            <Spinner size={28} variant={type} tone="inherit" label="正在绘制" />
          </div>
        )}
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong>{title}</strong>
        <Button variant={busy ? 'secondary' : 'primary'} onClick={() => start(!busy)}>
          {!busy && <RefreshCw size={15} aria-hidden />}
          {busy ? '取消绘制' : '换一张封面'}
        </Button>
      </div>
    </Card>
  )
}
