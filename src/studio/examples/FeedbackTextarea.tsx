import { useState } from 'react'
import { MessagesSquare, Send, CheckCircle2 } from 'lucide-react'
import { Button, Card, Segmented, Input, Badge } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const topics = [
  { label: '体验', prompt: '哪一步让你印象最深？', example: '移动端阅读时，希望标题能跟随正文定位。' },
  { label: '建议', prompt: '希望增加什么功能？', example: '希望支持按最近阅读时间对书架进行排序。' },
  { label: '问题', prompt: '请描述出错前的操作。', example: '打开笔记后切换字号，阅读位置回到了开头。' },
]
export default function FeedbackTextarea() {
  const [current, select] = useState('体验')
  const [notes, save] = useState<Record<string, string>>({})
  const [sent, submit] = useState(false)
  const item = topics.find((t) => t.label === current)!
  const text = notes[current] ?? ''
  function write(value: string) {
    save({ ...notes, [current]: value })
  }
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .feedback-receipt{animation:feedback-rise .4s var(--yuani-ease-out)}
 @keyframes feedback-rise{from{translate:0 8px;opacity:.2}}
 }`}</style>
      <div style={row}>
        <MessagesSquare color="var(--yuani-primary)" size={18} aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>阅读反馈</strong>
        <Badge tone={sent ? 'success' : 'neutral'}>{sent ? '已提交' : '本地模拟'}</Badge>
      </div>
      {sent ? (
        <>
          <div
            className="feedback-receipt"
            role="status"
            style={{
              ...stack,
              background: 'var(--yuani-success-soft)',
              borderRadius: 12,
              padding: 16,
              gap: 12,
            }}
          >
            <strong style={{ ...row, color: 'var(--yuani-success-text)' }}>
              <CheckCircle2 size={18} aria-hidden />
              {item.label}反馈已记录
            </strong>
            <div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{text.trim()}</div>
            <span style={muted}>本次内容仅在当前页面显示。</span>
          </div>
          <Button variant="secondary" onClick={() => submit(false)}>
            返回修改
          </Button>
        </>
      ) : (
        <>
          <Segmented
            block
            aria-label="反馈分类"
            options={topics.map((t) => t.label)}
            value={current}
            onChange={select}
          />
          <div className="yuani-field">
            反馈内容
            <Input
              mode="textarea"
              aria-label="反馈内容"
              value={text}
              placeholder={item.prompt}
              rows={3}
              maxLength={80}
              showCount
              onChange={write}
            />
          </div>
          <span style={muted}>
            {text.trim().length < 8 ? '请输入至少 8 个字符。' : '切换分类会保留各自的草稿。'}
          </span>
          <div style={row}>
            <Button variant="secondary" disabled={!!text.trim()} onClick={() => write(item.example)}>
              使用示例
            </Button>
            <Button
              style={{ flex: '1 0 auto' }}
              disabled={text.trim().length < 8}
              onClick={() => submit(true)}
            >
              <Send size={15} aria-hidden />
              模拟提交
            </Button>
          </div>
        </>
      )}
    </Card>
  )
}
