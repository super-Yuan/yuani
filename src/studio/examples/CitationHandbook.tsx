import { useState } from 'react'
import { Card, Citation, Badge, Button } from '../../lib/Primitives.tsx'
const text =
  '第一章 · 日常用印\n申请人应在提交后两个工作日内补齐材料。\n\n第二章 · 跨区用印\n归档人员应在收到纸质件后两个工作日内完成登记。'
const excerpt = '两个工作日内'
const sections = ['日常用印', '跨区用印']
export default function CitationHandbook() {
  const [index, change] = useState(0)
  const [offset, move] = useState(text.indexOf(excerpt))
  const [details, show] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div>
        引用核对　<Badge tone="primary">用印管理办法 · 第 3 版</Badge>
      </div>
      <Citation
        title="用印管理办法"
        quote={excerpt}
        content={text}
        onLocate={(at, i) => {
          move(at)
          change(i)
          show(false)
        }}
        onOpen={() => show(true)}
      />
      <small role="status">
        {sections[index]} · 原文偏移 {offset}
      </small>
      {details && (
        <div style={{ display: 'grid', gap: 12 }}>
          <strong>来源详情 · {sections[index]}</strong>
          <span>制度编号 YN-024 · 归口部门为办公室</span>
          <Button variant="secondary" onClick={() => show(false)}>
            关闭详情
          </Button>
        </div>
      )}
    </Card>
  )
}
