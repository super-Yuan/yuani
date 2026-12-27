import { useState } from 'react'
import { Assistant, Badge, Switch, type AssistantRequest } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 'var(--yuani-space-4)',
  width: '100%',
  maxWidth: 510,
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--yuani-space-2)',
  flexWrap: 'wrap',
  fontSize: 'var(--yuani-text-sm)',
} as const
const panel = {
  display: 'grid',
  gap: 'var(--yuani-space-2)',
  fontSize: 'var(--yuani-text-sm)',
  background: 'var(--yuani-canvas)',
  borderRadius: 'var(--yuani-radius-md)',
  padding: 'var(--yuani-space-4)',
  lineHeight: 1.65,
  overflowWrap: 'anywhere',
} as const

const notes = [
  {
    id: 'release',
    title: '发布进度',
    content: '已完成 18 项回归验收。还有 2 项移动端兼容性测试，计划在周四完成。',
  },
  { id: 'docs', title: '交付清单', content: '设计稿与变更记录已归档。上线前还需要补齐新手指南和演示视频。' },
]
export default function StreamAssistant() {
  const [offline, setOffline] = useState(false)
  const [receipt, show] = useState('演示使用本地资料，不会发送网络请求。')
  async function answer(question: string, { signal, update }: AssistantRequest) {
    show('正在分段整理资料…')
    const note = notes.find((n) => question.includes(n.title) || question.includes(n.title.slice(0, 2)))
    const text = note
      ? '**' + note.title + '**\n\n' + note.content
      : '没有对应的记录。试试“发布进度”或“交付清单”。'
    let cursor = 0
    await new Promise<void>((resolve, reject) => {
      function cancel() {
        window.clearInterval(timer)
        show('已中止。可以重新生成或换一个问题。')
        reject(new Error('已中止'))
      }
      const timer = window.setInterval(() => {
        if (offline) {
          window.clearInterval(timer)
          signal.removeEventListener('abort', cancel)
          show('已模拟请求失败。关闭故障模拟后点击重试。')
          reject(new Error('模拟故障'))
          return
        }
        cursor += 2
        update(text.slice(0, cursor))
        if (cursor >= text.length) {
          window.clearInterval(timer)
          signal.removeEventListener('abort', cancel)
          resolve()
        }
      }, 190)
      signal.addEventListener('abort', cancel, { once: true })
    })
    show('已完成。可以对本次简报进行评价。')
    return { content: text, sourceIds: note ? [note.id] : [] }
  }
  return (
    <div style={frame}>
      <div style={panel}>
        <div style={row}>
          <Badge tone="info">本地流式演示</Badge>
          <label style={{ ...row, marginLeft: 'auto' }}>
            模拟故障
            <Switch
              aria-label="模拟故障"
              checked={offline}
              onChange={(e) => setOffline(e.currentTarget.checked)}
            />
          </label>
        </div>
        <span role="status">{receipt}</span>
      </div>
      <Assistant
        title="项目简报"
        records={notes}
        onAsk={answer}
        onFeedback={(q, value) =>
          show(
            '「' +
              q +
              '」' +
              (value === 'up' ? '已标记为有帮助' : value === 'down' ? '已标记为需改进' : '已撤回评价'),
          )
        }
      />
    </div>
  )
}
