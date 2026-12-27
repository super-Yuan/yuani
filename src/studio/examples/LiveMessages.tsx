import { useEffect, useState } from 'react'
import { Button, MessageList, type MessageItem } from '../../lib/Primitives.tsx'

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

const source: MessageItem[] = [
  { id: 'q1', role: 'user', content: '上周同步了哪些需求？' },
  { id: 'a1', content: '确定了两项需求，优化异常提示、支持筛选结果导出。' },
  { id: 'q2', role: 'user', content: '本周验收有什么安排？' },
  { id: 'a2', content: '周三联调，周五验收。运营团队会在验收前准备 5 条测试记录。' },
  { id: 'q3', role: 'user', content: '整理一份验收清单。' },
]
const chunks = [
  '验收前',
  '请确认以下内容。',
  '\n1. 检查必填字段',
  '与重复提交提示。',
  '\n2. 核对导出文件的列名、',
  '日期和筛选条数。',
  '\n3. 使用只读账号',
  '确认操作权限。',
  '\n4. 记录未通过的条目，',
  '同步责任人及复测时间。',
]
export default function LiveMessages() {
  const [position, move] = useState(0)
  const [running, run] = useState(false)
  const done = position === chunks.length
  useEffect(() => {
    if (!running || done) return
    const timer = window.setTimeout(() => move(position + 1), 340)
    return () => window.clearTimeout(timer)
  }, [running, position, done])
  const items: MessageItem[] = [...source]
  if (position || running)
    items.push({
      id: 'a3',
      name: '会议助手',
      content: chunks.slice(0, position).join(''),
      status: done ? 'done' : running ? (position ? 'streaming' : 'loading') : 'stopped',
    })
  return (
    <div style={frame}>
      <strong>周会记录 · 流式回复</strong>
      <MessageList items={items} height={290} />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button
          onClick={() => {
            if (done || position === 0) {
              move(1)
              run(true)
            } else run(!running)
          }}
        >
          {done ? '重新生成' : running ? '暂停生成' : position ? '继续生成' : '生成清单'}
        </Button>
        <span style={note} role="status">
          {done ? '清单已完成' : running ? '正在逐段显示' : '本地播放示例'}
        </span>
      </div>
      <span style={note}>生成时向上查看历史，点「有新消息」回到最新进度。</span>
    </div>
  )
}
