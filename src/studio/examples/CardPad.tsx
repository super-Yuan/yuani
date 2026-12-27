import { useRef, useState } from 'react'
import { Mail, Download, PenLine, Eye, RotateCcw } from 'lucide-react'
import {
  Card,
  SignaturePad,
  type SignaturePadHandle,
  type SignatureStroke,
  Button,
} from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const paper = '#fff7df'
const ink = '#193c52'
const greeting = '愿海风捎来好消息'
const cover =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="504" viewBox="0 0 400 168">
    <path fill="#8fd6de" d="M0 0H400V168H0Z"/>
    <circle cx="128" cy="66" r="45" fill="#fff0b7"/>
    <path fill="#f5fcf1" d="M25 41q0-8 10-8q5-18 24-8q9-2 12 8q10-1 12 8ZM178 61q2-9 13-9q10-16 24 1q13-2 14 8Z"/>
    <path stroke="#275465" d="M122 23q6 0 12 7q4-10 13-11M157 41q4-2 8 4q2-6 8-7" fill="none" stroke-width="2.2"/>
    <path fill="#52a5ad" d="M0 86L66 74L94 84L152 67L219 92L263 72L335 81V112H0Z"/>
    <path fill="#25849b" d="M0 93H400V168H0Z"/>
    <path fill="none" stroke-linecap="round" stroke="#f8d891" stroke-width="2" d="M67 96H185M87 101H164M74 107H124M132 107H148M100 113H172M96 119H153M122 125H174"/>
    <path fill="#256450" d="M400 51L345 78L296 69L251 91L235 118L400 156Z"/>
    <path fill="#1a5051" d="M400 68L359 81L314 84L290 102L261 87L221 110L199 135L400 161Z"/>
    <g stroke="#173f51" stroke-width="2">
      <path d="M278 30V9M261 41H295M266 37V26H290V37Z" fill="#ffe69e"/>
      <path d="M262 26L278 15L294 26Z" fill="#d85939"/>
      <path d="M265 40H291L298 96H258Z" fill="#fff7e5"/>
    </g>
    <path fill="#de5333" d="M265 41H291L292 51H264ZM262 65H294L296 79H260Z"/>
    <path d="M274 96V87A4 4 0 0 1 282 87V96ZM276 54H280V61H276ZM276 68H280V75H276Z" fill="#1b4252"/>
    <path fill="#df6c42" d="M279 3L296 8L279 12Z"/>
    <path fill="#e98140" d="M48 113V68L18 113ZM52 82L71 113H52Z"/>
    <path fill="#ffedd2" d="M12 117H77L67 125H23Z"/>
    <path fill="#0f5b80" d="M0 134Q54 107 131 135T279 124T400 109V168H0Z"/>
    <path d="M0 147Q45 123 139 147T269 136T410 123M-10 154Q45 131 138 155T268 144T400 130" fill="none" stroke="#85c8cb" stroke-width="1.8"/>
    <path fill="#163f5c" d="M0 155Q60 141 143 161T297 146T400 133V168H0Z"/>
    <g transform="translate(355 34) rotate(13)" stroke="#fff9df" fill="none">
      <circle r="24" stroke-width="1.5" stroke-dasharray="3 2"/>
      <circle r="19"/>
      <path d="M0-13V11M-8-4H8M-11 1Q0 21 11 1M-14 4L-11 1L-7 2M14 4L11 1L7 2" stroke-width="2"/>
    </g>
  </svg>`)

async function readImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

async function compose(signature: string) {
  const [art, author] = await Promise.all([readImage(cover), readImage(signature)])
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 960
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 1200, 960)
  ctx.drawImage(art, 0, 0, 1200, 504)
  ctx.fillStyle = ink
  ctx.textAlign = 'center'
  ctx.font = 'bold 54px serif'
  ctx.fillText(greeting, 600, 617, 1000)
  ctx.fillStyle = '#ce7341'
  ctx.fillRect(546, 657, 108, 5)
  const k = Math.min(1020 / author.width, 232 / author.height)
  ctx.drawImage(
    author,
    600 - (author.width * k) / 2,
    807 - (author.height * k) / 2,
    author.width * k,
    author.height * k,
  )
  return canvas.toDataURL('image/png')
}

export default function CardPad() {
  const [strokes, write] = useState<SignatureStroke[]>([])
  const [image, show] = useState('')
  const [busy, working] = useState(false)
  const [failed, report] = useState(false)
  const pad = useRef<SignaturePadHandle>(null)
  const title = useRef<HTMLHeadingElement>(null)
  async function preview() {
    const signature = pad.current?.toDataURL()
    if (!signature) return
    working(true)
    report(false)
    try {
      show(await compose(signature))
      title.current?.focus({ preventScroll: true })
    } catch {
      report(true)
    } finally {
      working(false)
    }
  }
  function edit(clear: boolean) {
    show('')
    if (clear) write([])
    title.current?.focus({ preventScroll: true })
  }
  function download() {
    const a = document.createElement('a')
    a.href = image
    a.download = '海风问候卡.png'
    a.click()
  }

  return (
    <Card style={stack}>
      <style>{`
      @media(prefers-reduced-motion:no-preference){
        .sea-letter-edit{animation:sea-letter-open .38s var(--yuani-ease-out)}
        .sea-letter-ready{animation:sea-letter-arrive .62s cubic-bezier(.2,.86,.32,1.1)}
        @keyframes sea-letter-open{from{opacity:.2;translate:0 6px}}
        @keyframes sea-letter-arrive{from{opacity:0;transform:perspective(850px) rotateX(-12deg) rotate(3deg) translateY(13px) scale(.94)}}
      }
    `}</style>
      <div style={row}>
        <Mail aria-hidden size={19} color="var(--yuani-primary)" />
        <h3
          tabIndex={-1}
          ref={title}
          style={{ fontSize: 16, margin: 0, marginRight: 'auto', outline: 'none' }}
        >
          问候卡片
        </h3>
        <span style={muted} role="status">
          {image ? '预览 · 1200 × 960' : '海边灯塔'}
        </span>
      </div>
      {image ? (
        <div style={stack}>
          <img
            className="sea-letter-ready"
            alt="海风问候卡"
            src={image}
            width={1200}
            height={960}
            style={{
              display: 'block',
              width: '100%',
              height: 'auto',
              borderRadius: 12,
              boxShadow: '0 6px 18px #173b561a',
            }}
          />
          <div style={row}>
            <Button style={{ flexGrow: 1 }} variant="secondary" onClick={() => edit(false)}>
              <PenLine size={15} aria-hidden />
              继续修改
            </Button>
            <Button style={{ flexGrow: 1 }} variant="secondary" onClick={() => edit(true)}>
              <RotateCcw size={15} aria-hidden />
              重新书写
            </Button>
          </div>
          <Button onClick={download}>
            <Download size={16} aria-hidden />
            下载卡片
          </Button>
        </div>
      ) : (
        <>
          <div
            className="sea-letter-edit"
            style={{ ...stack, gap: 0, background: paper, borderRadius: 12, overflow: 'hidden' }}
          >
            <img
              src={cover}
              width={400}
              height={168}
              style={{ display: 'block', width: '100%', height: 'auto' }}
              alt="灯塔与帆船"
            />
            <div style={{ ...stack, padding: 14, gap: 12 }}>
              <strong style={{ textAlign: 'center', fontSize: 18, color: ink, fontFamily: 'serif' }}>
                {greeting}
              </strong>
              <span
                aria-hidden
                style={{ justifySelf: 'center', width: 36, height: 2, background: '#ce7341' }}
              />
              <SignaturePad
                ref={pad}
                aria-label="卡片落款"
                placeholder="为朋友写下落款"
                height={110}
                color={ink}
                strokeWidth={3}
                defaultValue={strokes}
                onChange={write}
                disabled={busy}
              />
            </div>
          </div>
          {failed && <span role="alert">生成卡片失败，请重试。</span>}
          <Button disabled={busy || !strokes.length} onClick={preview}>
            <Eye size={16} aria-hidden />
            {busy ? '正在生成' : '预览卡片'}
          </Button>
        </>
      )}
    </Card>
  )
}
