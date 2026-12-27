import { useState } from 'react'
import { Card, Bubble, Button } from '../../lib/Primitives.tsx'
import { crossing } from '../../demo/media.ts'
export default function MediaResponse() {
  const [index, pick] = useState(1)
  const [registered, register] = useState(false)
  const plans = ['建议在周五上午举办现场交流。', '建议在周六下午举办现场交流并开放直播。']
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Bubble
        name="活动策划助手"
        content={plans[index]}
        versions={plans}
        version={index}
        onVersionChange={(i) => {
          pick(i)
          register(false)
        }}
        media={[{ type: 'video', src: crossing.src, label: crossing.title }]}
        embedded={
          <Card style={{ display: 'grid', gap: 12 }}>
            <strong>晴空列车放映会 · {index ? '周六 15 时' : '周五 10 时'}</strong>
            <Button onClick={() => register(!registered)}>{registered ? '取消报名' : '预约活动'}</Button>
          </Card>
        }
      />
    </Card>
  )
}
