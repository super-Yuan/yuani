import { useState } from 'react'
import { Images, Expand } from 'lucide-react'
import { Badge, Card, ImagePreview } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

function landscape(alt: string, sky: string, light: string, scene: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="810" viewBox="0 0 800 450">
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".68" stop-color="${light}"/></linearGradient>
 <path fill="url(#sky)" d="M0 0H800V450H0Z"/>
 ${scene}</svg>`
  return { alt, src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) }
}
const pine = (x: number, y: number, size: number) =>
  `<path transform="translate(${x} ${y}) scale(${size})" d="M0 0L-8 23H-4L-13 37H-8L-16 53H16L8 37H13L4 23H8Z"/>`
const photos = [
  landscape(
    '雪峰余晖',
    '#a18ac9',
    '#ffc380',
    `
  <circle cx="537" cy="184" r="106" fill="#fff5c4"/>
  <path fill="#ffe9c9" opacity=".62" d="M600 57H800V68H536ZM0 150L221 160H0ZM340 133H595L430 125Z"/>
  <path fill="#ac7ba5" d="M0 210L166 139 245 232 389 166 490 252 712 114 800 200V450H0Z"/>
  <path fill="#f6b493" d="M712 114L620 202 696 161 723 192 725 162 767 170Z"/>
  <path fill="#55548f" d="M0 208L108 171 138 179 271 67 327 130 352 140 402 212 450 217 565 301 800 219V450H0Z"/>
  <path fill="#ffdcb9" d="M271 67L212 150 242 128 228 179 256 160 282 185 293 155 352 187 402 212 352 140 327 130Z"/>
  <path fill="#f39c83" d="M271 67L327 130 352 140 402 212 385 203 331 167 319 177 293 155Z"/>
  <path fill="#353c74" d="M0 170Q248 218 418 323Q591 267 800 172V450H0Z"/>
  <path fill="#242a54" d="M0 270Q378 412 800 257V450H0Z"/>
  <g fill="#111c40">${Array.from({ length: 63 }, (_, i) => pine(i * 13, 185 + 162 * Math.sin(i / 20) + ((i * 11) % 59), 1 + (i % 5) / 3)).join('')}
  <path d="M0 261Q356 523 800 276V450H0Z"/></g>
  <path fill="#111c40" d="M494 394V365L524 336 554 365V394Z"/>
  <path fill="#fff2ac" d="M513 366H521V378H513ZM526 366H534V378H526Z"/>
 `,
  ),
  landscape(
    '海湾月升',
    '#162459',
    '#8fd5ed',
    `
  <circle fill="#fff7da" cx="296" cy="132" r="73"/>
  <g fill="#fff7da">${Array.from({ length: 66 }, (_, i) => `<circle cx="${(i * 173) % 800}" cy="${(i * 37) % 180}" r="${(i % 3) * 0.5 + 1}"/>`).join('')}</g>
  <path fill="#5986b5" d="M0 122Q160 148 280 271Q449 244 628 154L800 110V450H0Z"/>
  <path fill="#2e5497" d="M0 209L142 228 304 304 581 216 706 142 800 135V450H0Z"/>
  <path fill="#4e9ec4" d="M0 277H800V450H0Z"/>
  <g fill="#fffbd8">${Array.from({ length: 25 }, (_, i) => `<rect x="${224 + Math.sin(i * 3.5) * 28}" y="${278 + i * 7}" width="${100 + i * 3}" height="2" rx="1" opacity="${1 - i * 0.033}"/>`).join('')}</g>
  <path fill="#142c60" d="M0 320L174 365 252 449H0ZM800 171L657 220 568 294 491 312 418 370 548 369 468 450H800Z"/>
  <path fill="#fff3cb" d="M557 211H579L589 298 548 302Z"/>
  <path fill="#ff886a" d="M549 206L568 185 588 206ZM554 235H582L584 249H552Z"/>
  <path fill="#fffad1" d="M557 206H579V219H557ZM555 208L210 176V232L555 215Z" opacity=".48"/>
 `,
  ),
  landscape(
    '沙丘行记',
    '#64a3ab',
    '#fff3c2',
    `
  <circle fill="#fff1b6" cx="402" cy="163" r="94"/>
  <path fill="#f3bd62" d="M0 178Q163 228 318 217T800 141V450H0Z"/>
  <path fill="#da7950" d="M800 141Q612 177 462 258T0 249V450H800Z"/>
  <path fill="#ffce73" d="M0 142Q255 290 464 290L620 450H0Z"/>
  <path fill="#ec8544" d="M0 142Q196 288 402 326L0 450Z"/>
  <path fill="#ac4744" d="M800 232Q521 242 376 322T0 450H800Z"/>
  <path fill="#793245" d="M800 232Q646 246 552 315L800 417Z"/>
  <path fill="#401f40" d="M0 330Q331 259 800 417V450H0Z"/>
  <path stroke="#57283f" stroke-width="4" stroke-linecap="round" fill="none" d="M266 118q20-9 28 8 9-21 30-17m-7-23q15-8 25 6 9-19 31-12m-116-7q10-7 19 6 5-14 19-10"/>
 `,
  ),
]
export default function PhotoPreview() {
  const [current, select] = useState(0)
  const [open, show] = useState(false)
  const photo = photos[current]
  return (
    <Card style={stack}>
      <style>{`
   .yuani-photo-link{position:relative;padding:0;display:block;cursor:pointer;border:0;border-radius:10px;background:#e7ecf7;overflow:hidden}
   .yuani-photo-link img{display:block;width:100%}
   .yuani-photo-link:focus-visible,.yuani-photo-link[aria-pressed=true]{outline:2px solid var(--yuani-primary);outline-offset:3px}
   @media(prefers-reduced-motion:no-preference){
    .yuani-photo-link img{transition:scale .38s var(--yuani-ease-out);animation:yuani-photo-switch .37s var(--yuani-ease-out)}
    .yuani-photo-link:hover img{scale:1.055}
    @keyframes yuani-photo-switch{from{opacity:.45;scale:1.07}}
   }
  `}</style>
      <div style={row}>
        <Images size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>光影画册</strong>
        <Badge>共 3 张</Badge>
      </div>
      <button
        className="yuani-photo-link"
        type="button"
        aria-label={'预览' + photo.alt}
        aria-haspopup="dialog"
        onClick={() => show(true)}
      >
        <img src={photo.src} alt={photo.alt} key={current} />
        <span
          style={{
            ...row,
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '28px 14px 12px',
            background: 'linear-gradient(transparent,#06122cb3)',
            color: 'white',
            fontSize: 14,
            justifyContent: 'space-between',
          }}
        >
          {photo.alt}
          <Expand size={17} aria-hidden />
        </span>
      </button>
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 14 }}
        role="group"
        aria-label="选择风景"
      >
        {photos.map(({ src, alt }, i) => (
          <button
            type="button"
            key={alt}
            className="yuani-photo-link"
            aria-pressed={current === i}
            onClick={() => select(i)}
          >
            <img src={src} alt={alt} />
          </button>
        ))}
      </div>
      <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>点击大图预览，用方向键切换作品。</span>
      <ImagePreview items={photos} open={open} onOpenChange={show} current={current} onChange={select} />
    </Card>
  )
}
