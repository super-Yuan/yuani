import { useState } from 'react'
import { Card, Select } from '../../lib/Primitives.tsx'

export default function CreateChoice() {
  const [tags, setTags] = useState(['设计评审', '发布准备', '数据分析'])
  const [tag, setTag] = useState('')
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <strong>任务分类</strong>
      <Select
        mode="table"
        aria-label="任务分类"
        placeholder="选择或创建标签"
        allowCreate
        options={tags.map((label) => ({ label, value: label }))}
        value={tag}
        onChange={setTag}
        onCreate={(option) => setTags([...tags, option.label])}
      />
      <span>
        已有 {tags.length} 个标签 · {tag || '输入新分类名称试试'}
      </span>
    </Card>
  )
}
