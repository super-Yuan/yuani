import { useState } from 'react'
import { Card, ModelPicker, Button, Select, type ModelOption } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  width: '100%',
  maxWidth: 520,
  margin: 'auto',
  minWidth: 0,
  gap: 16,
  overflowWrap: 'anywhere',
} as const
const note = { color: 'var(--yuani-muted)', fontSize: 'var(--yuani-text-sm)', lineHeight: 1.65 }

const catalog: ModelOption[] = [
  {
    id: 'swift',
    name: '初晴 · 通用',
    capabilities: ['文字', '文档'],
    provider: '示例资源池',
    context: '32K',
  },
  {
    id: 'vision',
    name: '初晴 · 视觉',
    capabilities: ['文字', '图片'],
    provider: '示例资源池',
    context: '64K',
  },
  {
    id: 'offline',
    name: '初晴 · 多模态',
    capabilities: ['文档', '图片'],
    provider: '示例资源池',
    status: 'offline',
  },
]
export default function ModelRouting() {
  const [task, choose] = useState('图片')
  const [id, select] = useState('')
  const [routing, save] = useState<Record<string, string>>({})
  const options = catalog.map((item) => {
    const supported = item.capabilities?.includes(task)
    return {
      ...item,
      disabled: !supported,
      description: supported ? '支持当前任务' : '不支持' + task + '任务',
    }
  })
  const model = options.find((item) => item.id === id && !item.disabled && item.status !== 'offline')
  return (
    <Card style={frame}>
      <label className="yuani-field">
        任务类型
        <Select
          aria-label="任务类型"
          value={task}
          onChange={(e) => {
            const next = e.currentTarget.value
            choose(next)
            select(routing[next] ?? '')
          }}
        >
          <option value="图片">票据识别</option>
          <option value="文字">工单分类</option>
          <option value="文档">文档归纳</option>
        </Select>
      </label>
      <ModelPicker items={options} selectedId={id} onSelect={select} searchable={false} compare={false} />
      <Button disabled={!model || routing[task] === id} onClick={() => save({ ...routing, [task]: id })}>
        保存本页配置
      </Button>
      <span role="status" style={note}>
        已配置 {Object.keys(routing).length} / 3 项 ·{' '}
        {routing[task]
          ? '当前任务使用 ' + catalog.find((item) => item.id === routing[task])?.name
          : '请为当前任务选择可用模型。'}
      </span>
    </Card>
  )
}
