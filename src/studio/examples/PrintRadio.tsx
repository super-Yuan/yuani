import { useState } from 'react'
import { BookOpen, Book, NotebookPen, LibraryBig, BookmarkCheck, RotateCcw } from 'lucide-react'
import { Card, Badge, Button, Radio } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const
const covers = [
  { value: '平装', icon: <BookOpen size={18} />, description: '米白书纸 · 轻便易携' },
  { value: '精装', icon: <Book size={18} />, description: '硬壳布面 · 附丝带书签' },
  { value: '线装', icon: <NotebookPen size={18} />, description: '本期暂不提供', disabled: true },
]
export default function PrintRadio() {
  const [preview, choose] = useState('平装')
  const [saved, save] = useState('')
  const hard = preview === '精装'
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
    @keyframes print-cover{from{opacity:.4;transform:perspective(680px) rotateY(-60deg) rotateZ(-5deg)}}
    .local-print-cover{animation:print-cover .46s var(--yuani-ease-out);transform-origin:left center}
   }`}</style>
      <div style={row}>
        <LibraryBig size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>独立出版 · 第 06 期</strong>
        <Badge tone={saved ? 'success' : 'neutral'} role="status">
          {saved ? '已保存 · ' + saved : '装帧预览'}
        </Badge>
      </div>
      <div
        style={{
          ...row,
          justifyContent: 'center',
          gap: 24,
          padding: 18,
          background: hard ? '#e8ede9' : '#f3ede0',
          borderRadius: 12,
          color: hard ? '#22483c' : '#643517',
        }}
      >
        <div
          key={preview}
          className="local-print-cover"
          aria-hidden
          style={{
            position: 'relative',
            width: 92,
            height: 124,
            borderRadius: hard ? '2px 6px 6px 2px' : 2,
            display: 'grid',
            boxShadow: hard
              ? '-6px 0 #183f39,0 3px #fff8de,0 6px #225249,0 10px 16px #10291c42'
              : '-2px 0 #aa5437,0 2px #fff8de,0 8px 12px #6e351d36',
            rotate: '-6deg',
            background: hard ? '#205b4d' : '#c44e34',
            color: hard ? '#ffda8c' : '#fff1cf',
          }}
        >
          <strong style={{ fontSize: 17, letterSpacing: 4, margin: '15px auto 0' }}>潮汐录</strong>
          <svg viewBox="0 0 92 62" width={92} height={62}>
            <circle cx={53} cy={19} r={14} fill="currentColor" />
            {Array.from({ length: 10 }, (_, i) => (
              <path
                key={i}
                transform={'translate(0 ' + i * 3.3 + ')'}
                d="M0 19 Q21 12 47 23T92 21"
                stroke="currentColor"
                strokeWidth={1.2}
                fill="none"
              />
            ))}
          </svg>
          <span style={{ fontSize: 8, letterSpacing: 2, textAlign: 'center' }}>VOL. 06</span>
          {hard && (
            <span
              style={{
                position: 'absolute',
                bottom: -12,
                right: 14,
                width: 6,
                height: 12,
                background: '#c74936',
              }}
            />
          )}
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          <strong style={{ fontSize: 16 }}>潮汐录</strong>
          <span>{preview} · 128 页</span>
          <small>{hard ? '157 × 220 mm' : '148 × 210 mm'}</small>
        </div>
      </div>
      <form
        style={stack}
        onSubmit={(e) => {
          e.preventDefault()
          save(String(new FormData(e.currentTarget).get('binding')))
        }}
        onReset={() => {
          save('')
          choose('平装')
        }}
      >
        <Radio
          mode="group"
          name="binding"
          aria-label="装帧方式"
          required
          defaultValue="平装"
          onChange={(option) => {
            choose(option)
            save('')
          }}
          variant="card"
          direction="vertical"
          options={covers}
        />
        <div style={{ ...row, gap: 8 }}>
          <Button type="reset" variant="secondary" style={{ flexGrow: 1 }}>
            <RotateCcw size={15} aria-hidden />
            恢复默认
          </Button>
          <Button type="submit" disabled={!!saved} style={{ flexGrow: 1 }}>
            <BookmarkCheck size={15} aria-hidden />
            保存选择
          </Button>
        </div>
      </form>
    </Card>
  )
}
