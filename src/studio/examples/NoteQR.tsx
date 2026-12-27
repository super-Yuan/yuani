import { useState, useRef } from 'react'
import { Download, StickyNote } from 'lucide-react'
import { Button, Card, Input, QRCode, Typography, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const note = '周六 14:00\n天台花园见，记得带画笔。'
const inks = { 墨黑: '#192235', 靛蓝: '#233a96', 松绿: '#0b5443' }
export default function NoteQR() {
  const [text, write] = useState(note),
    [ink, select] = useState('墨黑')
  const image = useRef<SVGSVGElement>(null)
  function save() {
    if (!image.current) return
    const file = new Blob([new XMLSerializer().serializeToString(image.current)], {
      type: 'image/svg+xml;charset=utf-8',
    })
    const link = document.createElement('a')
    link.download = '我的便笺.svg'
    link.href = URL.createObjectURL(file)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <StickyNote size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>便笺传递</strong>
        <Button variant="secondary" disabled={text === note} onClick={() => write(note)}>
          恢复便笺
        </Button>
      </div>
      <div className="yuani-field">
        便笺内容
        <Input
          mode="textarea"
          aria-label="便笺内容"
          placeholder="输入一段短文字"
          value={text}
          maxLength={96}
          showCount
          rows={2}
          onChange={write}
        />
      </div>
      <Segmented block aria-label="二维码颜色" options={Object.keys(inks)} value={ink} onChange={select} />
      <QRCode
        aria-label="便笺二维码"
        ref={image}
        value={text.trim() ? text : ''}
        color={inks[ink as keyof typeof inks]}
        size={196}
        style={{ justifySelf: 'center' }}
      />
      <Typography variant="caption" tone="muted" style={{ textAlign: 'center' }}>
        扫码读取原文，内容只在本机生成。
      </Typography>
      <Button disabled={!text.trim()} onClick={save}>
        <Download size={15} aria-hidden />
        下载二维码
      </Button>
    </Card>
  )
}
