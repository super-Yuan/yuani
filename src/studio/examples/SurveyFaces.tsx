import { useState } from 'react'
import { Headphones, Check } from 'lucide-react'
import { Badge, Button, Card, Rating } from '../../lib/Primitives.tsx'

const layout = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 20,
  width: '100%',
  maxWidth: 480,
  margin: 'auto',
}
const row = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 10,
} as const

export default function SurveyFaces() {
  const [score, rate] = useState<number | null>(null)
  const [topic, pick] = useState('')
  const [sent, submit] = useState(false)
  const happy = score !== null && score >= 4
  const options = happy ? ['解说生动', '选曲出色', '节奏舒服'] : ['解说内容', '背景音乐', '播放速度']
  return (
    <Card style={layout}>
      <div style={row}>
        <Headphones aria-hidden size={18} color="var(--yuani-primary)" />
        <span
          style={{
            marginRight: 'auto',
            color: 'var(--yuani-muted)',
            fontSize: 13,
          }}
        >
          海岸博物馆 · 语音导览
        </span>
        <Badge tone={sent ? 'success' : 'primary'}>{sent ? '已提交' : '匿名调研'}</Badge>
      </div>
      <strong style={{ fontSize: 17 }}>今天的讲解听得尽兴吗？</strong>
      <Rating
        mode="faces"
        aria-label="导览满意度"
        value={score}
        readOnly={sent}
        onChange={(next) => {
          if (next === null || next >= 4 !== happy) pick('')
          rate(next)
        }}
      />
      <div
        style={{
          ...layout,
          gap: 12,
          borderTop: '1px solid var(--yuani-border)',
          paddingTop: 16,
        }}
      >
        <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          {sent
            ? '已记录 ' + score + ' 分' + (topic ? ' · ' + topic : '')
            : score === null
              ? '选一个表情，告诉我们你的感受。'
              : happy
                ? '最打动你的是什么？（选填）'
                : '最希望我们改进什么？（选填）'}
        </span>
        {score !== null && !sent && (
          <div style={row}>
            {options.map((item) => (
              <Button
                key={item}
                variant={topic === item ? 'primary' : 'secondary'}
                aria-pressed={topic === item}
                onClick={() => pick(topic === item ? '' : item)}
              >
                {topic === item && <Check size={15} aria-hidden />}
                {item}
              </Button>
            ))}
          </div>
        )}
      </div>
      <Button
        variant={sent ? 'secondary' : 'primary'}
        disabled={score === null}
        onClick={() => submit(!sent)}
      >
        {sent ? '修改反馈' : '提交反馈'}
      </Button>
    </Card>
  )
}
