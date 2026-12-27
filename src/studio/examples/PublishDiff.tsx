import { useState } from 'react'
import { TextDiff, Checkbox } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 570,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--yuani-space-4)',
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
  gap: 6,
  padding: 'var(--yuani-space-3)',
  background: 'var(--yuani-canvas)',
  borderRadius: 'var(--yuani-radius-md)',
  color: 'var(--yuani-text)',
  fontSize: 'var(--yuani-text-sm)',
  lineHeight: 1.7,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
} as const

const messages = ['已核对版本号', '已验证功能描述']
const before = '客户端 3.2\n新增文件上传。\n优化搜索。'
const after = '客户端 3.3\n新增批量上传，支持失败重试。\n优化跨团队搜索。'
export default function PublishDiff() {
  const [checked, set] = useState<string[]>([])
  const [decision, decide] = useState('')
  return (
    <div style={frame}>
      <strong>发布中心 · 版本说明</strong>
      <div style={row}>
        {messages.map((m) => (
          <label style={row} key={m}>
            <Checkbox
              checked={checked.includes(m)}
              onChange={(e) =>
                set(e.currentTarget.checked ? [...checked, m] : checked.filter((s) => s !== m))
              }
            />
            {m}
          </label>
        ))}
      </div>
      <TextDiff
        before={before}
        after={after}
        view="split"
        disabled={checked.length < messages.length}
        onAccept={decide}
        onReject={() => decide(before)}
      />
      <div role="status" style={panel}>
        <strong>待发布版本</strong>
        {decision || (checked.length === messages.length ? '请选择要保留的版本。' : '请先完成两项核对。')}
      </div>
    </div>
  )
}
