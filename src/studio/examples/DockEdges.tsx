import { useState } from 'react'
import { AiDock, Button, Card, Badge } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const notes = ['周三前确认发布清单。', '周四完成双端回归。', '周五收集首轮反馈。']
export default function DockEdges() {
  const [side, set] = useState('右侧')
  const [text, write] = useState<string[]>([])
  return (
    <AiDock
      title="会议摘录"
      context={'位置 · ' + side}
      onEdgeChange={(edge) => set({ left: '左侧', right: '右侧', top: '上方', bottom: '下方' }[edge])}
      main={
        <Card style={{ ...frame, minHeight: 226 }}>
          <div style={row}>
            <strong>本周行动计划</strong>
            <Badge tone="primary">{text.length} 项</Badge>
          </div>
          {text.length ? (
            text.map((note) => <div key={note}>{note}</div>)
          ) : (
            <span>从会议摘录中选择要保留的行动项。</span>
          )}
          <div>
            <Button disabled={!text.length} variant="secondary" onClick={() => write([])}>
              清空行动项
            </Button>
          </div>
        </Card>
      }
      aside={
        <>
          {notes.map((note) => (
            <Button
              key={note}
              variant={text.includes(note) ? 'primary' : 'secondary'}
              aria-pressed={text.includes(note)}
              onClick={() => write(text.includes(note) ? text.filter((t) => t !== note) : [...text, note])}
            >
              {note}
            </Button>
          ))}
        </>
      }
    />
  )
}
