import { useState } from 'react'
import { ChatLayout, Sender, Conversations, MessageList } from '../../lib/Primitives.tsx'
const threads = [
  { id: '1', title: '周会记录', summary: '周一 10 点讨论一期排期。' },
  { id: '2', title: '产品交流', summary: '请收集新手引导的反馈。' },
]
export default function ChatHistory() {
  const [id, pick] = useState('1')
  const [messages, save] = useState<Record<string, string[]>>({})
  const [drafts, keep] = useState<Record<string, string>>({})
  const [view, focus] = useState<'navigation' | 'main' | 'aside'>('main')
  const thread = threads.find((t) => t.id === id)!
  const sent = messages[id] ?? []
  return (
    <ChatLayout
      title="会话笔记"
      activeRegion={view}
      onRegionChange={focus}
      navigation={
        <Conversations
          items={threads}
          selectedId={id}
          onSelect={(v) => {
            pick(v)
            focus('main')
          }}
        />
      }
      main={
        <MessageList
          key={id}
          height={220}
          items={[
            { id: 'intro', content: thread.summary },
            ...sent.map((content, i) => ({ id: 'm' + i, role: 'user' as const, content })),
          ]}
        />
      }
      footer={
        <Sender
          rows={1}
          value={drafts[id] ?? ''}
          onChange={(v) => keep({ ...drafts, [id]: v })}
          placeholder={'补充' + thread.title}
          onSend={(v) => {
            save({ ...messages, [id]: [...sent, v] })
            keep({ ...drafts, [id]: '' })
          }}
        />
      }
    />
  )
}
