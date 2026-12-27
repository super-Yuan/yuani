import { useState } from 'react'
import { Button, Card, StreamText, Switch } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  gap: 'var(--yuani-space-4)',
  overflowWrap: 'anywhere',
} as const
const row = { display: 'flex', gap: 'var(--yuani-space-2)', alignItems: 'center', flexWrap: 'wrap' } as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.7 }

const report = [
  '### 版本发布清单',
  '已完成 **12 项** 验收，剩余 2 项待确认。',
  '- 复测批量导入的空值提示',
  '- 核对权限变更记录',
  '',
  '执行 `npm run build` 后再核对产物。',
  '',
  '![部署示意图](https://example.invalid/diagram.png)',
].join('\n')

export default function MarkdownStream() {
  const [markdown, format] = useState(true)
  const [round, replay] = useState(0)
  return (
    <Card style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>交付助手</strong>
        <label style={row}>
          <Switch checked={markdown} onChange={(e) => format(e.currentTarget.checked)} /> Markdown
        </label>
      </div>
      <StreamText content={report} format={markdown ? 'markdown' : 'text'} speed={42} key={round} controls />
      <span style={note}>外部图片仅显示占位说明。关闭 Markdown 查看原文。</span>
      <Button variant="secondary" onClick={() => replay(round + 1)}>
        重播报告
      </Button>
    </Card>
  )
}
