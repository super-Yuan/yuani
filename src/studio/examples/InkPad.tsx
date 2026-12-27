import { useState, useRef } from 'react'
import { PenTool, Download } from 'lucide-react'
import {
  Card,
  SignaturePad,
  type SignaturePadHandle,
  Button,
  Segmented,
  Slider,
  Badge,
} from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const inks = [
  ['墨黑', '#203145'],
  ['钴蓝', '#294ec2'],
  ['朱红', '#bc4636'],
].map(([label, value]) => ({
  value,
  label,
  icon: <span style={{ width: 11, height: 11, borderRadius: '50%', background: value }} />,
}))

export default function InkPad() {
  const [color, choose] = useState(inks[0].value)
  const [size, setSize] = useState(3)
  const [count, setCount] = useState(0)
  const pad = useRef<SignaturePadHandle>(null)
  function download() {
    const src = pad.current?.toDataURL()
    if (!src) return
    const link = document.createElement('a')
    link.href = src
    link.download = '手写落款.png'
    link.click()
  }

  return (
    <Card style={stack}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.ink-preview-line{transition:stroke var(--yuani-duration-base),stroke-width var(--yuani-duration-base) var(--yuani-ease-out)}}'
        }
      </style>
      <div style={row}>
        <PenTool size={19} color={color} aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>手写落款</strong>
        <Badge role="status" tone={count ? 'primary' : 'neutral'}>
          {count} 笔
        </Badge>
      </div>
      <div style={{ ...stack, gap: 8 }}>
        <Segmented aria-label="墨水颜色" block options={inks} value={color} onChange={choose} />
        <div style={{ ...row, gap: 12 }}>
          <svg aria-hidden width={52} height={28} viewBox="0 0 52 28">
            <path
              d="M6 20Q23 -4 22 14T46 9"
              className="ink-preview-line"
              strokeLinecap="round"
              stroke={color}
              strokeWidth={size}
              fill="none"
            />
          </svg>
          <Slider
            style={{ flex: '1 1 64px' }}
            aria-label="笔画粗细"
            aria-valuetext={size + ' 像素'}
            min={1}
            max={9}
            value={size}
            onChange={setSize}
          />
          <span style={{ ...muted, fontVariantNumeric: 'tabular-nums' }}>{size} px</span>
        </div>
      </div>
      <div style={{ position: 'relative', isolation: 'isolate' }}>
        <div
          aria-hidden
          style={{
            position: 'absolute',
            insetInline: 16,
            top: 136,
            borderTop: '1px dashed var(--yuani-control-border)',
          }}
        />
        <SignaturePad
          ref={pad}
          aria-label="手写落款"
          placeholder="写下昵称或画个标记"
          height={176}
          color={color}
          strokeWidth={size}
          onChange={(strokes) => setCount(strokes.length)}
        />
      </div>
      <span style={muted}>方向键移动笔尖，空格落笔或抬笔。下载的图片只保留笔迹。</span>
      <Button disabled={!count} onClick={download}>
        <Download size={16} aria-hidden />
        下载透明 PNG
      </Button>
    </Card>
  )
}
