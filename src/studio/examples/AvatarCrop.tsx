import { useEffect, useRef, useState } from 'react'
import { Download, ImageUp, ScanFace } from 'lucide-react'
import {
  Button,
  Card,
  ImageCropper,
  Link,
  Typography,
  type ImageCropperHandle,
} from '../../lib/Primitives.tsx'

const kitten =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 400 300">
  <rect fill="#a7dfce" width="400" height="300"/>
  <circle cx="200" cy="154" r="126" fill="#ccedde"/>
  <g id="branch">
    <path d="M78 317Q118 211 40 87" fill="none" stroke="#267265" stroke-width="4"/>
    <path d="M71 151Q7 135 17 92Q71 101 71 151M84 185Q54 130 83 96Q110 149 84 185M90 224Q21 213 14 155Q81 187 90 224M89 260Q79 196 132 177Q131 221 89 260" fill="#499d88"/>
    <path d="M94 314Q72 291 30 212Q89 223 94 314M52 289Q84 257 139 244Q132 301 52 289" fill="#277765"/>
  </g>
  <use href="#branch" transform="translate(400,28) scale(-1,1)"/>
  <g fill="#fff8df">
    <path id="star" d="M96 22Q96 43 82 43Q96 43 96 65Q96 43 110 43Q96 43 96 22"/>
    <use href="#star" x="209" y="16"/><use href="#star" x="224" y="111"/>
    <circle cx="263" cy="24" r="4"/><circle cx="76" cy="83" r="5"/><circle cx="172" cy="43" r="3"/>
  </g>
  <path fill="#ffb356" d="M125 309Q127 210 201 200Q276 216 277 309"/>
  <path fill="#fff6df" d="M155 305Q167 237 199 229Q231 238 245 305"/>
  <path fill="#e7653c" d="M135 203Q194 232 263 202L258 236Q225 255 141 234Z"/>
  <path fill="#ffb356" d="M104 143Q96 92 107 53Q113 29 169 86Q212 74 233 86Q284 29 293 54Q303 89 296 143C326 212 258 228 199 228C131 228 75 205 104 143Z"/>
  <g fill="#ef875b"><path d="M116 115L118 63L151 93ZM249 93L283 63L285 115Z"/></g>
  <path fill="#d97c32" d="M172 85Q187 132 190 81L205 81Q216 142 224 83Q196 76 172 85"/>
  <path fill="#fff6df" d="M99 186Q127 182 158 167Q182 157 193 129Q201 108 210 129Q231 176 300 186Q283 229 200 230Q121 228 99 186"/>
  <g fill="#4c372c">
    <ellipse cx="149" cy="150" rx="8" ry="12"/><ellipse cx="251" cy="150" rx="8" ry="12"/>
    <path d="M190 165Q188 157 200 158T210 165L200 172Z"/>
  </g>
  <g fill="#fff9eb"><circle cx="147" cy="146" r="3"/><circle cx="249" cy="146" r="3"/></g>
  <g fill="#ff886f"><ellipse cx="129" cy="169" rx="12" ry="6"/><ellipse cx="271" cy="169" rx="12" ry="6"/></g>
  <g fill="none" stroke="#594035" stroke-width="3" stroke-linecap="round">
    <path d="M200 167V176Q185 192 178 176M200 176Q215 192 222 176"/>
    <path d="M132 183L80 179M134 192L86 205M268 183L320 179M266 192L314 205"/>
  </g>
  <circle fill="#ae4f27" cx="200" cy="245" r="15"/><circle fill="#ffd670" cx="200" cy="243" r="14"/>
  <path stroke="#a65e2e" stroke-width="3" stroke-linecap="round" d="M193 244H207M200 244V256"/>
</svg>`)

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0, 1fr)' }

export default function AvatarCrop() {
  const crop = useRef<ImageCropperHandle>(null)
  const input = useRef<HTMLInputElement>(null)
  const reader = useRef<FileReader | null>(null)
  const [src, setSource] = useState(kitten)
  const [ready, setReady] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<string>()

  useEffect(() => () => reader.current?.abort(), [])

  function read(file?: File) {
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setError('请选择不超过 8 MB 的 PNG、JPG 或 WebP 图片。')
      return
    }
    setError('')
    setPending(true)
    const next = new FileReader()
    reader.current = next
    next.onload = () => {
      setSource(String(next.result))
      setPending(false)
    }
    next.onerror = () => {
      setError('无法读取文件，请重新选择。')
      setPending(false)
    }
    next.readAsDataURL(file)
  }

  return (
    <Card style={stack}>
      <div style={row}>
        <ScanFace size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>头像工坊</strong>
        {!preview && (
          <Button variant="secondary" disabled={pending} onClick={() => input.current?.click()}>
            <ImageUp size={16} aria-hidden />
            {pending ? '读取中' : '导入图片'}
          </Button>
        )}
        <input
          hidden
          aria-label="选择本地图片"
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            read(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
      <div hidden={!!preview}>
        <ImageCropper
          ref={crop}
          src={src}
          alt={src === kitten ? '橘猫插画' : '本地图片'}
          outputWidth={600}
          onReadyChange={setReady}
          disabled={pending}
        />
      </div>
      {preview ? (
        <>
          <div
            role="status"
            style={{
              ...stack,
              justifyItems: 'center',
              padding: '26px 12px',
              borderRadius: 14,
              background: 'var(--yuani-canvas)',
            }}
          >
            <img
              src={preview}
              alt="圆形头像预览"
              width={136}
              height={136}
              style={{
                borderRadius: '50%',
                border: '4px solid var(--yuani-surface)',
                boxShadow: '0 6px 24px #253a5520',
              }}
              onLoad={(e) => {
                if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                  e.currentTarget.animate?.(
                    [
                      { opacity: 0, transform: 'scale(.85) translateY(10px)' },
                      { opacity: 1, transform: 'scale(1) translateY(0)' },
                    ],
                    { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' },
                  )
                }
              }}
            />
            <div style={{ ...row, alignItems: 'center' }}>
              {[48, 32, 24].map((size) => (
                <img
                  key={size}
                  src={preview}
                  width={size}
                  height={size}
                  alt=""
                  style={{ borderRadius: '50%' }}
                />
              ))}
            </div>
            <Typography variant="caption" tone="muted">
              圆形预览 · 下载 600 × 600 方形 PNG
            </Typography>
          </div>
          <div style={{ ...row, justifyContent: 'space-between' }}>
            <Button variant="secondary" onClick={() => setPreview(undefined)}>
              继续调整
            </Button>
            <Link download="头像.png" href={preview} underline="always">
              <Download size={16} aria-hidden />
              下载头像
            </Link>
          </div>
        </>
      ) : (
        <>
          {error && (
            <Typography variant="caption" role="alert" tone="danger">
              {error}
            </Typography>
          )}
          <div style={row}>
            {src !== kitten ? (
              <Button
                variant="secondary"
                disabled={pending}
                onClick={() => {
                  setSource(kitten)
                  setError('')
                }}
              >
                还原插画
              </Button>
            ) : (
              <Typography variant="caption" tone="muted">
                仅在本地处理 · 最大 8 MB
              </Typography>
            )}
            <Button
              style={{ marginLeft: 'auto' }}
              disabled={pending || !ready}
              onClick={() => setPreview(crop.current?.toDataURL())}
            >
              生成头像
            </Button>
          </div>
        </>
      )}
    </Card>
  )
}
