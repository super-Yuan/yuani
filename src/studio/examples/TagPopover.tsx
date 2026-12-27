import { useState } from 'react'
import { AudioLines, Check, Tags } from 'lucide-react'
import { Badge, Button, Card, Checkbox, Popover } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const labels = [
  { name: '自然声', tone: 'success' },
  { name: '城市', tone: 'primary' },
  { name: '雨天', tone: 'info' },
  { name: '清晨', tone: 'warning' },
  { name: '人声', tone: 'danger' },
] as const
const waveform = [
  8, 18, 12, 14, 32, 20, 15, 6, 12, 22, 34, 48, 37, 29, 14, 8, 12, 26, 36, 29, 22, 10, 14, 10, 19, 29, 37, 22,
  17, 14, 19, 29, 22, 14, 8, 12,
]
export default function TagPopover() {
  const [tags, save] = useState(['自然声', '雨天'])
  const [draft, edit] = useState(tags)
  const [open, toggle] = useState(false)
  return (
    <Card style={stack}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .recording-tags span{animation:recording-tag-in var(--yuani-duration-slow) var(--yuani-ease-out) backwards}
    @keyframes recording-tag-in{from{opacity:0;translate:0 5px}}
   }
  `}</style>
      <div style={row}>
        <AudioLines size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>雨后的湿地</strong>
        <span style={muted}>02:36</span>
      </div>
      <div
        style={{
          ...row,
          gap: 3,
          height: 72,
          background: 'var(--yuani-primary-soft)',
          borderRadius: 12,
          paddingInline: 14,
        }}
        aria-hidden
      >
        {waveform.map((height, i) => (
          <span
            key={i}
            style={{
              flex: 1,
              height,
              borderRadius: 5,
              background: 'var(--yuani-primary)',
              opacity: 0.32 + height / 80,
            }}
          />
        ))}
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={muted}>录音标签 · {tags.length}</span>
        <Popover
          title="编辑标签"
          open={open}
          onOpenChange={(next) => {
            if (next) edit(tags)
            toggle(next)
          }}
          content={(close) => (
            <span style={{ ...stack, gap: 10 }}>
              {labels.map(({ name }) => {
                const checked = draft.includes(name)
                return (
                  <label key={name} style={{ ...row, cursor: 'pointer', minHeight: 28 }}>
                    <Checkbox
                      checked={checked}
                      onChange={() => edit(checked ? draft.filter((t) => t !== name) : [...draft, name])}
                    />
                    {name}
                  </label>
                )
              })}
              <span
                style={{
                  ...row,
                  borderTop: '1px solid var(--yuani-border)',
                  paddingTop: 14,
                  justifyContent: 'flex-end',
                }}
              >
                <Button variant="secondary" onClick={close}>
                  取消
                </Button>
                <Button
                  onClick={() => {
                    save(draft)
                    close()
                  }}
                >
                  <Check size={15} aria-hidden />
                  保存标签
                </Button>
              </span>
            </span>
          )}
        >
          <Button variant="secondary">
            <Tags size={15} aria-hidden />
            编辑标签
          </Button>
        </Popover>
      </div>
      <div style={row} role="status" className="recording-tags">
        {tags.length ? (
          tags.map((tag, i) => (
            <Badge
              key={tag}
              tone={labels.find((l) => l.name === tag)?.tone}
              style={{ animationDelay: i * 40 + 'ms' }}
            >
              {tag}
            </Badge>
          ))
        ) : (
          <span style={muted}>还没有标签</span>
        )}
      </div>
    </Card>
  )
}
