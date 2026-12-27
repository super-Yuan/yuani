import { useState } from 'react'
import { Headset, RotateCcw, Send } from 'lucide-react'
import { Badge, Button, Card, Rating } from '../../lib/Primitives.tsx'

const labels = ['请给本次答疑打分', '很不满意', '不太满意', '一般', '满意', '非常满意']
const positive = ['响应及时', '解释清楚', '态度友好']
const negative = ['等待较久', '答复含糊', '仍未解决']

export default function ServiceRating() {
  const [score, rate] = useState(4)
  const [tags, choose] = useState<string[]>([])
  const [sent, submit] = useState(false)
  const choices = score >= 4 ? positive : negative
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Headset size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>答疑服务</strong>
        <Badge tone={sent ? 'success' : 'primary'}>{sent ? '已反馈' : '待反馈'}</Badge>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 8, justifyItems: 'center' }}>
        <Rating
          aria-label="服务评分"
          value={score}
          readOnly={sent}
          clearable={false}
          onChange={(n) => {
            if (score >= 4 !== n >= 4) choose([])
            rate(n)
          }}
        />
        <span role="status">{labels[score]}</span>
      </div>
      <div style={{ padding: '12px 0', borderTop: '1px solid var(--yuani-border)' }}>
        <div style={{ fontSize: 13, color: 'var(--yuani-muted)', marginBottom: 10 }}>
          {sent ? '已提交的反馈' : score >= 4 ? '哪些体验值得肯定？' : '哪些方面需要改进？'}
        </div>
        <div
          role="group"
          aria-label="反馈标签"
          style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}
        >
          {sent
            ? tags.length
              ? tags.map((tag) => <Badge key={tag}>{tag}</Badge>)
              : '仅提交评分'
            : choices.map((tag) => {
                const picked = tags.includes(tag)
                return (
                  <Button
                    key={tag}
                    style={{ fontSize: 13, paddingInline: 8 }}
                    variant={picked ? 'primary' : 'secondary'}
                    aria-pressed={picked}
                    onClick={() => choose(picked ? tags.filter((t) => t !== tag) : [...tags, tag])}
                  >
                    {tag}
                  </Button>
                )
              })}
        </div>
      </div>
      <Button variant={sent ? 'secondary' : 'primary'} onClick={() => submit(!sent)}>
        {sent ? (
          <>
            <RotateCcw size={15} aria-hidden />
            修改反馈
          </>
        ) : (
          <>
            <Send size={15} aria-hidden />
            提交反馈
          </>
        )}
      </Button>
    </Card>
  )
}
