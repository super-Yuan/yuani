import { useState } from 'react'
import { Backpack, RotateCcw } from 'lucide-react'
import { Checkbox, Card, MarkdownEditor, Button, Progress } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const start =
  '## 林间采集 · 晨间组\n\n- [x] 记录本\n- [ ] 微距镜头\n- [x] 防水袋\n- [ ] 手持放大镜\n\n> 在步道上观察，不采摘。'
export default function FieldNotes() {
  const [text, write] = useState(start)
  const tasks = [...text.matchAll(/^- \[([ xX])\] (.+)$/gm)]
  const total = tasks.length,
    done = tasks.filter((t) => t[1] !== ' ').length
  return (
    <Card style={grid}>
      <div style={row}>
        <Backpack size={19} color="#18725a" />
        <strong style={{ marginRight: 'auto' }}>装备核对</strong>
        <span role="status" style={quiet}>
          已装入 {done} / {total}
        </span>
      </div>
      <Progress value={total ? (100 * done) / total : 0} />
      <div style={{ ...row, gap: 16 }}>
        {!total && <span style={quiet}>用「- [ ] 名称」加入一件装备。</span>}
        {tasks.map((t) => (
          <label style={{ ...row, gap: 6, cursor: 'pointer' }} key={t.index}>
            <Checkbox
              checked={t[1] !== ' '}
              onChange={(e) => {
                const i = t.index + 3
                write(text.slice(0, i) + (e.currentTarget.checked ? 'x' : ' ') + text.slice(i + 1))
              }}
            />
            {t[2]}
          </label>
        ))}
      </div>
      <MarkdownEditor aria-label="林间清单" value={text} onChange={write} height={218} />
      <div style={row}>
        <span style={{ ...quiet, marginRight: 'auto' }}>勾选装备，或在原文中增加任务行。</span>
        <Button variant="secondary" disabled={text === start} onClick={() => write(start)}>
          <RotateCcw size={15} />
          恢复清单
        </Button>
      </div>
    </Card>
  )
}
