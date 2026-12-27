import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Expand, X, HardDrive } from 'lucide-react'
import { Button, Card, ImagePreview } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

const sample = {
  alt: '色彩练习.svg',
  src:
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="480" viewBox="0 0 800 480">
  <path fill="#293d95" d="M0 0H800V480H0Z"/>
  ${Array.from({ length: 16 }, (_, i) => `<rect x="-90" y="-90" width="180" height="180" rx="34" fill="none" stroke="${['#f8efd4', '#84dcd5', '#f3cd77', '#fd9679'][i % 4]}" stroke-width="13" transform="translate(${100 + i * 40},240) rotate(${i * 15})"/>`).join('')}
 </svg>`),
}
export default function LocalPreview() {
  const [image, select] = useState<typeof sample>()
  const [error, warn] = useState('')
  const [open, show] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const reader = useRef<FileReader>(null)
  useEffect(() => () => reader.current?.abort(), [])
  function pick(file: File | undefined) {
    if (!file) return
    reader.current?.abort()
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
      return warn('请选择 JPG、PNG 或 WebP 图片。')
    if (file.size > 8 * 1024 * 1024) return warn('图片过大，请选择 8 MB 以内的文件。')
    warn('')
    const request = new FileReader()
    reader.current = request
    request.onload = () => select({ src: String(request.result), alt: file.name })
    request.onerror = () => warn('读取文件失败，请重新选择。')
    request.onloadend = () => {
      reader.current = null
    }
    request.readAsDataURL(file)
  }
  return (
    <Card style={stack}>
      <style>{`
     .local-preview-link{display:block;padding:0;border:0;border-radius:12px;background:var(--yuani-canvas);cursor:zoom-in;overflow:hidden;aspect-ratio:5/3;width:100%}
     .local-preview-link:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:3px}
     @media(prefers-reduced-motion:no-preference){
      .local-preview-link img{animation:yuani-import .38s var(--yuani-ease-out);transition:scale .38s var(--yuani-ease-out)}
      .local-preview-link:hover img{scale:1.045}
      @keyframes yuani-import{from{scale:.95;opacity:.25}}
     }
   `}</style>
      <div style={row}>
        <HardDrive size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>本地看图</strong>
        {image && (
          <Button
            variant="secondary"
            onClick={() => {
              reader.current?.abort()
              select(undefined)
              warn('')
            }}
          >
            <X size={15} aria-hidden />
            清空
          </Button>
        )}
      </div>
      {image ? (
        <div style={{ ...stack, gap: 10 }}>
          <button
            className="local-preview-link"
            type="button"
            aria-label="打开大图"
            aria-haspopup="dialog"
            onClick={() => show(true)}
          >
            <img
              alt={image.alt}
              src={image.src}
              key={image.alt}
              style={{ display: 'block', objectFit: 'contain', height: '100%', width: '100%' }}
              onError={() => {
                select(undefined)
                show(false)
                warn('无法读取这张图片，请换一张试试。')
              }}
            />
          </button>
          <strong
            style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', fontSize: 14 }}
          >
            {image.alt}
          </strong>
        </div>
      ) : (
        <div
          style={{
            ...stack,
            gap: 9,
            padding: '30px 14px',
            borderRadius: 12,
            background: 'var(--yuani-canvas)',
            justifyItems: 'center',
            textAlign: 'center',
          }}
        >
          <ImagePlus size={32} strokeWidth={1.6} color="var(--yuani-primary)" aria-hidden />
          <strong style={{ fontSize: 15 }}>选择一张图片</strong>
          <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>JPG、PNG 或 WebP，限 8 MB</span>
        </div>
      )}
      <input
        ref={input}
        hidden
        type="file"
        aria-label="本地文件"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          pick(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {error && (
        <span role="alert" style={{ color: 'var(--yuani-danger-text)', fontSize: 13 }}>
          {error}
        </span>
      )}
      <div style={row}>
        <Button style={{ flex: '1 0 auto' }} onClick={() => (image ? show(true) : input.current?.click())}>
          {image ? (
            <>
              <Expand size={16} aria-hidden />
              预览图片
            </>
          ) : (
            '选择图片'
          )}
        </Button>
        <Button
          variant="secondary"
          style={{ flex: '1 0 auto' }}
          onClick={() => {
            if (image) input.current?.click()
            else {
              reader.current?.abort()
              select(sample)
              warn('')
            }
          }}
        >
          {image ? '重新选择' : '使用示例'}
        </Button>
      </div>
      <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        只在当前浏览器读取图片，文件不会上传。
      </span>
      <ImagePreview items={image ? [image] : []} open={open} onOpenChange={show} />
    </Card>
  )
}
