import { useState } from 'react'
import { Check, PencilLine, PenTool } from 'lucide-react'
import { Badge, Button, Card, Rating } from '../../lib/Primitives.tsx'

export default function CourseRating() {
  const [score, rate] = useState(4.5)
  const [saved, save] = useState(false)
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 20 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span
          style={{
            display: 'grid',
            placeItems: 'center',
            width: 52,
            height: 56,
            borderRadius: 10,
            background: 'var(--yuani-primary-soft)',
            color: 'var(--yuani-primary)',
          }}
        >
          <PenTool size={23} aria-hidden />
        </span>
        <div>
          <strong style={{ fontSize: 16 }}>图标设计入门</strong>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 12,
              color: 'var(--yuani-muted)',
              marginTop: 6,
            }}
          >
            8 课时<Badge tone="success">已学完</Badge>
          </div>
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0,1fr)',
          justifyItems: 'center',
          gap: 8,
          padding: '18px 6px',
          background: 'var(--yuani-canvas)',
          borderRadius: 10,
        }}
      >
        <strong style={{ fontSize: 18 }}>{score ? score.toFixed(1) + ' 分' : '尚未评分'}</strong>
        <Rating aria-label="课程评分" value={score} allowHalf onChange={rate} readOnly={saved} />
        <span role="status" style={{ color: 'var(--yuani-muted)', fontSize: 12 }}>
          {saved ? '评价已提交，感谢反馈' : '支持半星，再次选择可清空'}
        </span>
      </div>
      <Button variant={saved ? 'secondary' : 'primary'} disabled={!score} onClick={() => save(!saved)}>
        {saved ? (
          <>
            <PencilLine size={15} aria-hidden />
            修改评价
          </>
        ) : (
          <>
            <Check size={15} aria-hidden />
            提交评价
          </>
        )}
      </Button>
    </Card>
  )
}
