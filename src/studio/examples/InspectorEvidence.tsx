import { useState } from 'react'
import { AiInspector, Card, Button } from '../../lib/Primitives.tsx'
const frame = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 14, alignContent: 'start' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const sources = [
  {
    id: 'S-08',
    name: '共享规则',
    page: 8,
    quote: '访客可以在线预览。',
    body: '项目文件默认仅成员可见。访客可以在线预览。下载原文件需要管理员另行授权。',
  },
  {
    id: 'S-23',
    name: '归档期限',
    page: 23,
    quote: '保留最近 30 天的历史版本。',
    body: '项目进入归档状态后不再接受新增附件。保留最近 30 天的历史版本。归档记录可以恢复。',
  },
]
export default function InspectorEvidence() {
  const [index, choose] = useState(0)
  const [focused, focus] = useState(false)
  const entry = sources[index]
  const parts = entry.body.split(entry.quote)
  return (
    <AiInspector
      title="引用核查"
      recordId={entry.id}
      main={
        <Card style={frame}>
          <strong>项目协作手册</strong>
          <div style={row}>
            {sources.map((s, i) => (
              <Button
                key={s.id}
                variant={index === i ? 'primary' : 'secondary'}
                onClick={() => {
                  choose(i)
                  focus(false)
                }}
              >
                {s.name}
              </Button>
            ))}
          </div>
          <div style={{ lineHeight: 1.9 }}>
            {parts[0]}
            {focused ? (
              <mark style={{ background: 'var(--yuani-primary-soft)', color: 'var(--yuani-primary)' }}>
                {entry.quote}
              </mark>
            ) : (
              entry.quote
            )}
            {parts[1]}
          </div>
        </Card>
      }
      fields={[
        { label: '条款', value: entry.name },
        { label: '页码', value: '第 ' + entry.page + ' 页' },
      ]}
      aside={<div>{entry.quote}</div>}
      footer={<Button onClick={() => focus(!focused)}>{focused ? '清除高亮' : '定位原文'}</Button>}
    />
  )
}
