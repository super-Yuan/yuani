import { useState } from 'react'
import { ChatLayout, Sender, Bubble, Prompts } from '../../lib/Primitives.tsx'
const notes = [
  { id: 'export', label: '如何导出报表？', answer: '打开数据中心，选择日期后点击导出。' },
  { id: 'record', label: '可以重新下载吗？', answer: '在导出记录中可以重新下载近 7 天内的文件。' },
]
export default function ChatBrief() {
  const [messages, setMessages] = useState<string[]>([])
  const [text, write] = useState('')
  return (
    <ChatLayout
      title="资料问答"
      bodyHeight={260}
      header={<Prompts items={notes} onSelect={(id) => write(notes.find((n) => n.id === id)!.label)} />}
      main={
        <>
          <Bubble name="资料助手" content="请选择快捷问题，或输入包含“导出”或“下载”的问题。" />
          {messages.map((s, i) => (
            <Bubble key={i} role={i % 2 ? 'assistant' : 'user'} content={s} />
          ))}
        </>
      }
      footer={
        <Sender
          rows={1}
          value={text}
          onChange={write}
          placeholder="提问或选择上方问题"
          onSend={(q) => {
            const answer = notes.find((n) => q.includes(n.id === 'export' ? '导出' : '下载'))?.answer
            setMessages([...messages, q, answer ?? '未找到相关说明，请尝试“导出”或“下载”。'])
            write('')
          }}
        />
      }
    />
  )
}
