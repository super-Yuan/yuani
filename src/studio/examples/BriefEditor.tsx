import { useState, useId, useRef } from 'react'
import { Music2, Check, Pencil, RotateCcw } from 'lucide-react'
import { RichTextEditor, Card, Button, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const initial =
  '<h2>弦乐组 · 周六合排</h2>' +
  '<p>请带齐分谱、铅笔和备用琴弦，按下表入场。</p>' +
  '<table><thead><tr><th>时间</th><th>安排</th></tr></thead>' +
  '<tbody><tr><td>14:30</td><td>3 号厅集合调音</td></tr><tr><td>15:00</td><td>全团合排</td></tr></tbody></table>' +
  '<p>如需请假，请提前<a href="mailto:strings@example.com">联系声部长</a>。</p>'
const initialText = initial.replace(/<[^>]*>/g, '')
export default function BriefEditor() {
  const [html, write] = useState(initial)
  const [text, setText] = useState(initialText)
  const [copy, remember] = useState({ html: initial, text: initialText })
  const [saves, increment] = useState(0)
  const [error, report] = useState('')
  const [saved, finish] = useState(false)
  const editor = useRef<HTMLDivElement>(null)
  const id = useId()
  const count = Array.from(text.replace(/\s/g, '')).length
  function save() {
    if (saved) {
      finish(false)
      return
    }
    if (!count || count > 120) {
      report(!count ? '请输入排练通知。' : '请将通知精简到 120 字以内。')
      editor.current?.focus()
      return
    }
    remember({ html, text })
    increment(saves + 1)
    finish(true)
  }
  function restore() {
    write(copy.html)
    setText(copy.text)
    report('')
    finish(saves > 0)
  }
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .brief-keys path{transition:fill .32s var(--yuani-ease-out)}
 .brief-keys[data-done] path{animation:brief-chime .48s var(--yuani-ease-out);transform-origin:center}
 @keyframes brief-chime{45%{transform:translateY(-7px)}}
 }`}</style>
      <div style={row}>
        <Music2 size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>排练通知</strong>
        <Badge tone={saved ? 'success' : 'neutral'} role="status">
          {saved ? '本页已保存 · 第 ' + saves + ' 版' : '编辑中'}
        </Badge>
      </div>
      <svg
        viewBox="0 0 400 60"
        width="100%"
        aria-hidden
        className="brief-keys"
        data-done={saved || undefined}
        style={{ display: 'block', background: '#172942', borderRadius: 10 }}
      >
        {Array.from({ length: 28 }, (_, i) => {
          const height = 5 + Math.abs(Math.sin(i * 0.72) + Math.cos(i * 0.29)) * 16
          return (
            <path
              key={i}
              style={{ animationDelay: i * 13 + 'ms' }}
              d={'M' + (13 + i * 13.7) + ' ' + (30 - height / 2) + 'h7v' + height + 'h-7z'}
              fill={i < (count / 120) * 28 ? (saved ? '#67dfb8' : '#8fc6ff') : '#536784'}
            />
          )
        })}
      </svg>
      <RichTextEditor
        ref={editor}
        value={html}
        aria-label="通知内容"
        aria-invalid={!!error}
        aria-describedby={error ? id : undefined}
        placeholder="写下集合时间和注意事项"
        height={288}
        showCount={false}
        allowImages={false}
        maxLength={4096}
        readOnly={saved}
        onChange={(next) => {
          write(next)
          report('')
        }}
        onTextChange={setText}
      />
      {error && (
        <span role="alert" id={id} style={{ ...muted, color: 'var(--yuani-danger-text)' }}>
          {error}
        </span>
      )}
      <div style={row}>
        <span
          style={{
            ...muted,
            marginRight: 'auto',
            color: count > 120 ? 'var(--yuani-danger-text)' : 'var(--yuani-muted)',
          }}
        >
          {count} / 120 字
        </span>
        {!saved && (copy.html !== html || error) && (
          <Button onClick={restore} variant="secondary">
            <RotateCcw size={15} aria-hidden />
            {saves ? '恢复已保存内容' : '还原示例'}
          </Button>
        )}
        <Button onClick={save} variant={saved ? 'secondary' : 'primary'}>
          {saved ? <Pencil size={15} aria-hidden /> : <Check size={15} aria-hidden />}
          {saved ? '修改通知' : '保存通知'}
        </Button>
      </div>
    </Card>
  )
}
