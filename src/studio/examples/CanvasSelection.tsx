import { useState } from 'react'
import { AiCanvas, Button, Input } from '../../lib/Primitives.tsx'
export default function CanvasSelection() {
  const [snippet, select] = useState('')
  const [notes, record] = useState<string[]>([])
  const [region, show] = useState<'main' | 'aside' | 'navigation'>('main')
  return (
    <AiCanvas
      title="访谈摘录"
      mainLabel="原始访谈"
      asideLabel="摘录本"
      activeRegion={region}
      onRegionChange={show}
      onSelection={select}
      main={
        <>
          <strong>受访者 07 · 归档流程</strong>
          <p style={{ lineHeight: 2 }}>
            整理项目时，我经常需要同时核对三个版本。要是能在资料侧边看到选中段落的批注，就能减少反复切换。
          </p>
          <Button variant="secondary" onClick={() => select('减少反复切换')}>
            选用关键句
          </Button>
        </>
      }
      aside={
        <>
          <strong>已收藏 {notes.length} 句</strong>
          {notes.length ? (
            notes.map((n, i) => (
              <span key={i}>
                {i + 1}. {n}
              </span>
            ))
          ) : (
            <span>在原始访谈中选中一段文字，再确认收藏。</span>
          )}
        </>
      }
      footer={
        <div style={{ display: 'grid', gap: 12 }}>
          <Input
            aria-label="摘录内容"
            value={snippet}
            onChange={(e) => select(e.target.value)}
            placeholder="选中的内容将出现在这里"
          />
          <Button
            disabled={!snippet.trim() || notes.includes(snippet.trim())}
            onClick={() => {
              record([...notes, snippet.trim()])
              select('')
              show('aside')
            }}
          >
            收藏到摘录本
          </Button>
        </div>
      }
    />
  )
}
