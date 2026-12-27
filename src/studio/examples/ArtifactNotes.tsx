import { useState } from 'react'
import { Card, Badge, Artifact } from '../../lib/Primitives.tsx'
const initial = [
  {
    id: 'v1',
    title: '方案初稿',
    format: 'markdown' as const,
    content: '## 试点安排\n\n先向 **10 位用户** 开放。\n\n- 确认报名名单\n- 收集首轮反馈',
  },
  {
    id: 'v2',
    title: '方案修订稿',
    format: 'markdown' as const,
    content:
      '## 试点安排\n\n先向 **20 位用户** 开放。\n\n| 时间 | 任务 |\n| --- | --- |\n| 周一 | 启动试点 |\n| 周四 | 访谈 |',
  },
]
export default function ArtifactNotes() {
  const [versions, store] = useState(initial)
  const [id, select] = useState('v2')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <strong>试点方案</strong>
        <Badge>已保存 {versions.length} 个版本</Badge>
      </div>
      <Artifact
        versions={versions}
        selectedId={id}
        onSelect={select}
        onRestore={(v) => {
          if (v.id === versions.at(-1)?.id) return '已是最新版本，请先选择历史版本。'
          const next = 'v' + (versions.length + 1)
          store([
            ...versions,
            { id: next, title: '从 ' + v.id + ' 恢复', format: 'markdown', content: v.content },
          ])
          select(next)
        }}
      />
    </Card>
  )
}
