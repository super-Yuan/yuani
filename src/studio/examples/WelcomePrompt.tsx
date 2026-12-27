import { useState } from 'react'
import { AiWelcome, Sender, Badge } from '../../lib/Primitives.tsx'
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const prompts = [
  { id: 'plan', title: '规划复盘', description: '提炼本次迭代的关键结论。' },
  { id: 'issue', title: '识别风险', description: '列出影响上线的风险，按紧急程度排序。' },
  { id: 'next', title: '分配任务', description: '梳理负责人、截止日期与验收条件。' },
]
export default function WelcomePrompt() {
  const [draft, edit] = useState('')
  const [sent, save] = useState('')
  return (
    <AiWelcome
      title="需要一起梳理什么？"
      items={prompts}
      onSelect={(id) => edit(prompts.find((x) => x.id === id)?.description ?? '')}
      aside={
        <Sender
          value={draft}
          onValueChange={edit}
          onSend={(text) => {
            save(text)
            edit('')
          }}
          placeholder="描述要处理的任务"
          sendLabel="提交问题"
        />
      }
      footer={
        <div role="status" style={row}>
          <Badge tone="primary">本地示例</Badge>
          {sent ? '已提交 · ' + sent : '选择问题可填入发送框。'}
        </div>
      }
    />
  )
}
