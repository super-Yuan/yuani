import { useRef, useState } from 'react'
import { Disc3, Download, Eye, RectangleHorizontal, RectangleVertical, Square } from 'lucide-react'
import {
  Button,
  Card,
  ImageCropper,
  Link,
  Segmented,
  Typography,
  type ImageCropperHandle,
} from '../../lib/Primitives.tsx'

const bands = Array.from(
  { length: 16 },
  (_, i) => '<path transform="translate(0 ' + i * 6 + ')" d="M-10 94C90 78 133 258 239 158S407 85 515 142"/>',
).join('')
const art =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1080" viewBox="0 0 500 360">
  <defs>
    <linearGradient id="night" x2=".1" y2="1">
      <stop stop-color="#141d46"/><stop offset="1" stop-color="#60408b"/>
    </linearGradient>
    <linearGradient id="disc" x2=".17" y2="1">
      <stop stop-color="#ffe399"/><stop offset=".5" stop-color="#ff8967"/><stop offset="1" stop-color="#d73c83"/>
    </linearGradient>
    <linearGradient id="wave">
      <stop stop-color="#fad3ac"/><stop offset=".48" stop-color="#ffd6cb"/><stop offset="1" stop-color="#ff7fad"/>
    </linearGradient>
  </defs>
  <rect width="500" height="360" fill="url(#night)"/>
  <g fill="#ffdae4"><path id="glint" d="M142 41Q142 56 133 56Q142 56 142 71Q142 56 151 56Q142 56 142 41"/>
    <use href="#glint" x="219" y="183"/><use href="#glint" x="270" y="19"/>
    <circle cx="358" cy="51" r="3"/><circle cx="107" cy="96" r="2"/><circle cx="393" cy="222" r="2"/>
    <circle cx="109" cy="257" r="3"/><circle cx="320" cy="299" r="2"/><circle cx="214" cy="32" r="2"/>
  </g>
  <g fill="none" stroke="#ffa58c" opacity=".6">
    <circle cx="250" cy="162" r="126"/><circle cx="250" cy="162" r="121"/>
    <ellipse cx="250" cy="162" rx="202" ry="61" transform="rotate(-21 250 162)"/>
  </g>
  <circle cx="250" cy="162" r="112" fill="url(#disc)"/>
  <g stroke="#862768" fill="none" opacity=".3" stroke-width=".7">
    ${[32, 40, 44, 55, 59, 67, 69, 85, 90, 98, 103].map((r) => '<circle cx="250" cy="162" r="' + r + '"/>').join('')}
  </g>
  <circle cx="250" cy="162" r="25" fill="#28204e"/><circle cx="250" cy="162" r="5" fill="#ffefad"/>
  <g transform="rotate(-26 250 162)" stroke="url(#wave)" fill="none" stroke-width="2.1">${bands}</g>
  <g fill="#ffedd2"><rect x="201" y="311" width="36" height="2"/><circle cx="250" cy="312" r="4"/><rect x="263" y="311" width="36" height="2"/></g>
</svg>`)

const options = [
  { value: '方形', label: '方形', icon: <Square size={14} aria-hidden /> },
  { value: '横版', label: '横版', icon: <RectangleHorizontal size={14} aria-hidden /> },
  { value: '竖版', label: '竖版', icon: <RectangleVertical size={14} aria-hidden /> },
]
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0, 1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const

export default function CoverCrop() {
  const crop = useRef<ImageCropperHandle>(null)
  const [ready, setReady] = useState(false)
  const [format, setFormat] = useState('方形')
  const [preview, setPreview] = useState<string>()
  const aspect = format === '横版' ? 16 / 9 : format === '竖版' ? 3 / 4 : 1
  return (
    <Card style={stack}>
      <div style={row}>
        <Disc3 aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>专辑封面</strong>
        <Typography variant="caption" tone="muted">
          960 × {Math.round(960 / aspect)} px
        </Typography>
      </div>
      <div hidden={!!preview}>
        <div style={stack}>
          <Segmented block aria-label="封面比例" options={options} value={format} onChange={setFormat} />
          <ImageCropper
            ref={crop}
            alt="落日唱片"
            src={art}
            aspect={aspect}
            outputWidth={960}
            onReadyChange={setReady}
          />
          <Button disabled={!ready} onClick={() => setPreview(crop.current?.toDataURL())}>
            <Eye size={16} aria-hidden />
            预览封面
          </Button>
        </div>
      </div>
      {preview && (
        <>
          <div
            role="status"
            style={{
              ...stack,
              justifyItems: 'center',
              padding: '28px 18px 22px',
              borderRadius: 14,
              background: 'linear-gradient(155deg,#382954,#1b1630)',
              color: '#fff',
            }}
          >
            <img
              alt={format + '专辑封面预览'}
              src={preview}
              style={{
                width: '100%',
                maxWidth: 220 * aspect,
                display: 'block',
                borderRadius: 6,
                boxShadow: '0 14px 22px #100e2280',
              }}
              onLoad={(e) => {
                if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                  e.currentTarget.animate?.(
                    [
                      { opacity: 0, transform: 'translateY(10px) rotate(-3deg)' },
                      { opacity: 1, transform: 'none' },
                    ],
                    { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' },
                  )
                }
              }}
            />
            <div style={{ textAlign: 'center' }}>
              <strong style={{ fontSize: 17, letterSpacing: 2 }}>落日频率</strong>
              <div style={{ color: '#dbcbe9', fontSize: 12, marginTop: 4 }}>合成器与暮色 · 单曲</div>
            </div>
          </div>
          <div style={{ ...row, justifyContent: 'space-between' }}>
            <Button variant="secondary" onClick={() => setPreview(undefined)}>
              返回裁剪
            </Button>
            <Link href={preview} download={'落日频率-' + format + '.png'} underline="always">
              <Download size={16} aria-hidden />
              下载封面
            </Link>
          </div>
        </>
      )}
    </Card>
  )
}
