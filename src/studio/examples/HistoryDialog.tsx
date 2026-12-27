import { useId, useState } from 'react'
import { FileText, History, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Dialog, Radio } from '../../lib/Primitives.tsx'

const versions = [
  { version: '1.4', author: '顾言', date: '06 月 18 日', note: '补充手势操作和键盘导航规则。' },
  { version: '1.3', author: '陈嘉', date: '06 月 12 日', note: '增加移动端搜索和空状态说明。' },
  { version: '1.2', author: '林沐', date: '06 月 05 日', note: '调整目录层级，合并重复章节。' },
]

export default function HistoryDialog() {
  const group = useId()
  const [open, setOpen] = useState(false)
  const [current, restore] = useState(0)
  const [selected, select] = useState(0)
  const active = versions[current]
  const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <div style={row}>
        <FileText aria-hidden color="var(--yuani-primary)" size={20} />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>交互设计指南</strong>
        <Badge tone="primary" role="status">
          当前 v{active.version}
        </Badge>
      </div>
      <div style={{ background: 'var(--yuani-canvas)', padding: 16, borderRadius: 10 }}>
        <div style={{ fontSize: 13, color: 'var(--yuani-muted)', marginBottom: 8 }}>
          {active.author} · {active.date}
        </div>
        {active.note}
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>{versions.length} 个历史版本</span>
        <Button
          variant="secondary"
          aria-haspopup="dialog"
          onClick={() => {
            select(current)
            setOpen(true)
          }}
        >
          <History size={16} aria-hidden />
          版本历史
        </Button>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="版本历史"
        description="选择一个版本恢复。其他版本仍会保留。"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              disabled={selected === current}
              onClick={() => {
                restore(selected)
                setOpen(false)
              }}
            >
              <RotateCcw size={15} aria-hidden />
              恢复版本
            </Button>
          </>
        }
      >
        <div role="radiogroup" aria-label="选择版本" style={{ display: 'grid', gap: 10 }}>
          {versions.map((item, i) => (
            <label
              key={item.version}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'center',
                padding: 12,
                cursor: 'pointer',
                borderRadius: 10,
                background: selected === i ? 'var(--yuani-primary-soft)' : undefined,
                border: '1px solid var(' + (selected === i ? '--yuani-primary' : '--yuani-border') + ')',
              }}
            >
              <Radio name={group} value={item.version} checked={selected === i} onChange={() => select(i)} />
              <span>
                <span style={row}>
                  <strong>v{item.version}</strong> {item.author} · {item.date}
                  {current === i && <Badge>当前</Badge>}
                </span>
                <span style={{ display: 'block', marginTop: 6, color: 'var(--yuani-muted)', fontSize: 13 }}>
                  {item.note}
                </span>
              </span>
            </label>
          ))}
        </div>
      </Dialog>
    </Card>
  )
}
