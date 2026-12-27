import { useState } from 'react'
import { MessageList, Sender, type MessageItem } from '../../lib/Primitives.tsx'

const frame = {
  minWidth: 0,
  width: '100%',
  maxWidth: 540,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 'var(--yuani-space-3)',
  overflowWrap: 'anywhere',
} as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.65 }

const initial: MessageItem[] = [
  { id: 'system', role: 'system', name: '知识库', content: '项目文档 · 2 条资料' },
  { id: 'ask', role: 'user', name: '产品组', content: '新同事在哪里申请测试权限？' },
  {
    id: 'answer',
    role: 'assistant',
    name: '入职助手',
    format: 'markdown',
    content: '进入 **工作台 → 权限申请**，选择测试环境，提交给项目负责人。',
  },
]
export default function ThreadMessages() {
  const [items, update] = useState(initial)
  const [selected, pick] = useState('')
  const [draft, write] = useState('')
  return (
    <div style={frame}>
      <strong>入职指南 · 引用追问</strong>
      <MessageList
        items={items}
        selectedId={selected}
        selectLabel="引用"
        onSelect={(id) => {
          const message = items.find((item) => item.id === id)
          if (!message) return
          pick(id)
          write('关于「' + message.content.slice(0, 60) + '」，')
        }}
      />
      <Sender
        value={draft}
        onValueChange={write}
        placeholder="选中一条消息或直接提问"
        caption="仅检索示例资料"
        onSend={(text) => {
          const answer = /多久|时间|时效/.test(text)
            ? '通常在一个工作日内完成审批。'
            : /测试|权限|申请/.test(text)
              ? '从权限申请中选择测试环境，提交后可在我的申请查看进度。'
              : '现有资料没有匹配内容。请试试「测试权限多久能批？」'
          pick('')
          update((old) => [
            ...old,
            { id: 'q' + old.length, role: 'user', content: text },
            { id: 'a' + old.length, name: '入职助手', content: answer },
          ])
        }}
      />
      <span style={note}>引用后可编辑草稿，按 Enter 发送。</span>
    </div>
  )
}
