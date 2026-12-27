import { useState } from 'react'
import { ScanSearch, Check, Undo2 } from 'lucide-react'
import { Badge, Button, Card, ImagePreview } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

const poster = {
  alt: '花期 · 春季版画展',
  src:
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 600 800">
  <path fill="#f9efcb" d="M0 0H600V800H0Z"/>
  <path stroke="#185642" stroke-width="34" fill="none" d="M322 800Q300 658 438 455"/>
  <path fill="#25634e" d="M313 730Q66 748 0 524Q223 512 313 730ZM319 772Q385 580 600 589Q569 807 319 772Z"/>
  <g transform="translate(429 382)" fill="#ec563d">
   ${Array.from({ length: 11 }, (_, i) => `<ellipse rx="57" ry="150" cy="-117" transform="rotate(${(360 * i) / 11})"/>`).join('')}
   <circle r="76" fill="#ffcb4e"/>
   ${Array.from({ length: 24 }, (_, i) => `<circle cy="-61" r="5" fill="#7e4031" transform="rotate(${15 * i})"/>`).join('')}
  </g>
  <g font-family="sans-serif" font-weight="bold" fill="#183d34">
   <text x="40" y="63" font-size="22" letter-spacing="4">PRINT FAIR</text>
   <text x="415" y="63" font-size="22">VOL. 09</text>
   <path stroke="#183d34" stroke-width="2" d="M40 86H560"/>
   <text x="32" y="225" font-size="126">花期</text>
   <text x="40" y="274" font-size="28" letter-spacing="4">春季版画展</text>
   <text x="40" y="371" font-size="33">03.19</text><text x="40" y="413" font-size="33">04.07</text>
   <text x="40" y="457" font-size="18">南岸美术馆</text>
  </g></svg>`),
}
export default function PosterPreview() {
  const [open, show] = useState(false)
  const [pass, approve] = useState(false)
  return (
    <Card style={stack}>
      <style>{`
    .preview-print{display:grid;place-items:center;padding:22px;background:var(--yuani-canvas);border-radius:12px;cursor:zoom-in;border:1px solid var(--yuani-border)}
    .preview-print:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:3px}
    @media(prefers-reduced-motion:no-preference){
     .preview-print img{transition:rotate .42s var(--yuani-ease-out),scale .42s var(--yuani-ease-out)}
     .preview-print:hover img{rotate:-3deg;scale:1.05}
     .preview-stamp{animation:yuani-stamp .36s var(--yuani-ease-out)}
     @keyframes yuani-stamp{from{opacity:.2;scale:1.18;rotate:-8deg}}
    }
  `}</style>
      <div style={row}>
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>展览海报 · 第三稿</strong>
        <div role="status">
          <Badge key={String(pass)} className="preview-stamp" tone={pass ? 'success' : 'warning'}>
            {pass ? '已通过' : '待校对'}
          </Badge>
        </div>
      </div>
      <button
        className="preview-print"
        type="button"
        aria-label="查看春季版画展海报"
        aria-haspopup="dialog"
        onClick={() => show(true)}
      >
        <img
          style={{ width: 'min(100%,162px)', boxShadow: '0 8px 16px #1c3d521f,0 2px 5px #1c3d521a' }}
          src={poster.src}
          alt={poster.alt}
        />
      </button>
      <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        双击预览图放大，拖动检查日期和场馆名称。
      </span>
      <div style={row}>
        <Button style={{ flex: '1 0 auto' }} aria-haspopup="dialog" onClick={() => show(true)}>
          <ScanSearch size={16} aria-hidden />
          预览海报
        </Button>
        <Button variant="secondary" style={{ flex: '1 0 auto' }} onClick={() => approve(!pass)}>
          {pass ? (
            <>
              <Undo2 size={16} aria-hidden />
              撤销通过
            </>
          ) : (
            <>
              <Check size={16} aria-hidden />
              通过校对
            </>
          )}
        </Button>
      </div>
      <ImagePreview open={open} onOpenChange={show} items={[poster]} />
    </Card>
  )
}
