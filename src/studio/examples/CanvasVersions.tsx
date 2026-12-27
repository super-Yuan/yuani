import { useState } from 'react'
import { AiCanvas, Artifact, Button, Input } from '../../lib/Primitives.tsx'
const initial = [
  { id: '1', title: '开放日 · 初稿', format: 'text' as const, content: '本周五下午三点开放参观。' },
]
export default function CanvasVersions() {
  const [versions, store] = useState(initial)
  const [id, pick] = useState('1')
  const [value, edit] = useState(initial[0].content + '\n每组限 8 人，请提前预约。')
  const [region, show] = useState<'main' | 'aside' | 'navigation'>('main')
  return (
    <AiCanvas
      title="发布版本"
      asideLabel="快照"
      activeRegion={region}
      onRegionChange={show}
      main={
        <>
          <Input mode="textarea" rows={5} value={value} onChange={edit} aria-label="公告草稿" />
          <Button
            disabled={!value.trim() || versions.at(-1)?.content === value}
            onClick={() => {
              const next = String(versions.length + 1)
              store([...versions, { id: next, title: '开放日 · V' + next, format: 'text', content: value }])
              pick(next)
              show('aside')
            }}
          >
            保存新版本
          </Button>
        </>
      }
      aside={
        <Artifact
          versions={versions}
          selectedId={id}
          onSelect={pick}
          onRestore={(v) => {
            edit(v.content)
            show('main')
          }}
        />
      }
    />
  )
}
