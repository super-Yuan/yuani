import { useState } from 'react'
import { BookOpen, Plus, RotateCcw } from 'lucide-react'
import { Card, Button, Splitter, Input, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, lineHeight: 1.65, color: 'var(--yuani-muted)' }

const draft = '雨很快就停了。\n窗外的梧桐树上，藏着一小片蓝天。'
const pieces = ['阳光从树叶间漏下来。', '一只燕子掠过窗前。', '街角传来风铃声。']
export default function ManuscriptSplitter() {
  const [text, write] = useState(draft),
    [locked, lock] = useState(false),
    [step, next] = useState(0)
  const addition = '\n' + pieces[step % pieces.length]
  return (
    <Card style={stack}>
      <div style={row}>
        <BookOpen size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>双栏手稿</strong>
        <label style={{ ...row, ...muted, gap: 6, cursor: 'pointer' }}>
          <Switch checked={locked} onChange={(e) => lock(e.currentTarget.checked)} />
          锁定比例
        </label>
      </div>
      <Splitter aria-label="编辑和预览比例" disabled={locked} min={36} max={64} style={{ height: 224 }}>
        <div style={{ ...stack, padding: 4, gap: 10 }}>
          <strong style={muted}>编辑</strong>
          <Input
            mode="textarea"
            value={text}
            aria-label="手稿正文"
            onChange={write}
            rows={7}
            maxLength={160}
          />
        </div>
        <div
          style={{
            padding: '12px 10px',
            borderRadius: 8,
            minHeight: '100%',
            boxSizing: 'border-box',
            background: '#fff5df',
            color: '#55391a',
          }}
        >
          <strong style={{ fontSize: 16 }}>雨后</strong>
          <div style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.9, marginTop: 12 }}>
            {text || '等待输入…'}
          </div>
        </div>
      </Splitter>
      <div style={row}>
        <Button
          disabled={text.length + addition.length > 160}
          onClick={() => {
            write((text ? text + '\n' : '') + addition.trim())
            next(step + 1)
          }}
        >
          <Plus size={14} aria-hidden />
          续写一句
        </Button>
        <Button
          style={{ marginLeft: 'auto' }}
          variant="secondary"
          onClick={() => {
            write(draft)
            next(0)
          }}
        >
          <RotateCcw size={14} aria-hidden />
          还原手稿
        </Button>
      </div>
    </Card>
  )
}
