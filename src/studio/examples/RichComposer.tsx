import { useState } from 'react'
import { Card, Sender } from '../../lib/Primitives.tsx'
export default function RichComposer() {
  const [receipt, save] = useState('')
  const [command, choose] = useState('')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Sender
        attachments
        voice
        mentions={[
          { id: 'q2', label: '季度回顾', description: '会议纪要' },
          { id: 'roadmap', label: '发布计划', description: '产品文档' },
        ]}
        commands={[
          { id: 'summary', label: '摘要', text: '提炼三条重点' },
          { id: 'next', label: '待办', text: '列出下一步行动' },
        ]}
        onCommand={choose}
        caption="附件保留在本地"
        onSend={(value, files) => save([value, ...files.map((file) => file.name)].join(' · '))}
      />
      <small>浏览器语音服务可能在线处理录音。点击语音输入后按提示授权。</small>
      {command && <small>已选命令 · {command}</small>}
      {receipt && (
        <div role="status" style={{ overflowWrap: 'anywhere' }}>
          已接收 · {receipt}
        </div>
      )}
    </Card>
  )
}
