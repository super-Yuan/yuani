import { useState } from 'react'
import { Terminal, Download, Table2, Braces } from 'lucide-react'
import { Button, Card, MarkdownEditor, Badge, type MarkdownMode } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const snippets = [
  '\x60\x60\x60sh\nnpm run build\n\x60\x60\x60',
  '| 终端 | 进度 |\n| --- | ---: |\n| 桌面 | 100% |\n| 移动 | 85% |',
]
export default function ReleaseNotes() {
  const [text, write] = useState(
    '# 更新日志 · 1.4\n\n### 新增\n\n- 可分享的阅读卡\n- 离线字体\n\n### 修复\n\n恢复上次阅读的位置。',
  )
  const [mode, change] = useState<MarkdownMode>('split')
  const [saved, remember] = useState<string>()
  function add(n: number) {
    write(text.trimEnd() + '\n\n' + snippets[n] + '\n')
    change('split')
  }
  function save() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'CHANGELOG.md'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1200)
    remember(text)
  }
  return (
    <Card style={grid}>
      <div style={row}>
        <Terminal size={19} aria-hidden />
        <strong style={{ marginRight: 'auto' }}>CHANGELOG.md</strong>
        <Badge tone={text === saved ? 'success' : 'neutral'}>{text === saved ? '已导出' : '草稿'}</Badge>
      </div>
      <div style={row}>
        <Button variant="secondary" onClick={() => add(0)}>
          <Braces size={16} />
          构建命令
        </Button>
        <Button variant="secondary" onClick={() => add(1)}>
          <Table2 size={16} />
          进度表格
        </Button>
      </div>
      <MarkdownEditor
        aria-label="更新说明"
        mode={mode}
        onModeChange={change}
        value={text}
        onChange={write}
        height={282}
      />
      <div style={row}>
        <span style={{ ...quiet, marginRight: 'auto' }}>可在工具栏切换原文和排版预览。</span>
        <Button disabled={!text.trim()} onClick={save}>
          <Download size={16} />
          下载日志
        </Button>
      </div>
    </Card>
  )
}
