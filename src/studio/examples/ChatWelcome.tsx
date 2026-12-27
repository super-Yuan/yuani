import { useState } from 'react'
import { ChatLayout, Bubble, Prompts, Button, Sender } from '../../lib/Primitives.tsx'
const starters = [
  { id: 'schedule', label: '整理活动日程', icon: 'write' as const, description: '生成活动筹备清单' },
  { id: 'agenda', label: '确认参会人数', icon: 'chart' as const, description: '核对现场座位' },
]
export default function ChatWelcome() {
  const [question, ask] = useState('')
  return (
    <ChatLayout
      title="活动筹备助手"
      empty={!question}
      welcome={
        <>
          <strong style={{ fontSize: 'var(--yuani-text-xl)' }}>今天从哪项准备开始？</strong>
          <Prompts
            mode="cards"
            items={starters}
            onSelect={(id) => ask(starters.find((s) => s.id === id)!.label)}
          />
        </>
      }
      main={
        <>
          <Bubble role="user" content={question} />
          <Bubble
            content={
              question.includes('日程')
                ? '先确认场地与嘉宾，再安排签到、分享及茶歇。'
                : question.includes('人数')
                  ? '已登记 48 人，预留 6 个机动座位，共需 54 席。'
                  : '已记录该事项，可继续确认日程或参会人数。'
            }
          />
          <Button variant="secondary" onClick={() => ask('')}>
            重新开始
          </Button>
        </>
      }
      footer={<Sender rows={1} onSend={ask} clearOnSend placeholder="输入筹备事项" />}
    />
  )
}
