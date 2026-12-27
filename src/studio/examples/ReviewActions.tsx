import { useState } from 'react'
import { Bubble, MessageActions, Sender } from '../../lib/Primitives.tsx'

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

const content = '上线前请先在测试环境验证角色权限，记录差异并提交复核。'
export default function ReviewActions() {
  const [saved, save] = useState(false)
  const [draft, edit] = useState('')
  const [answer, add] = useState('')
  return (
    <div style={frame}>
      <strong>消息工具栏 · 引用与收藏</strong>
      <Bubble content={content} copyable={false} name="交付助手" />
      <MessageActions
        content={content}
        copyable={false}
        items={[
          { id: 'star', label: saved ? '已收藏' : '收藏', pressed: saved },
          { id: 'quote', label: '引用回复' },
          { id: 'clear', label: '清空草稿', disabled: !draft },
        ]}
        onAction={(id) => {
          if (id === 'star') save(!saved)
          if (id === 'quote') edit('「' + content + '」\n')
          if (id === 'clear') edit('')
        }}
      />
      <Sender
        value={draft}
        onValueChange={edit}
        onSend={add}
        sendLabel="预览"
        aria-label="引用草稿"
        placeholder="引用回复后补充说明"
        caption="仅在此处预览"
      />
      <span role="status" style={note}>
        {saved ? '已加入本页收藏' : '尚未收藏'} · {answer ? '回复预览' : '输入后可预览回复'}
      </span>
      {answer && <Bubble role="user" content={answer} />}
    </div>
  )
}
