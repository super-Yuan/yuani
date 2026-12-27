import { useState } from 'react'
import { Card, ModelPicker, type ModelOption } from '../../lib/Primitives.tsx'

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

const models: ModelOption[] = [
  {
    id: 'river-fast',
    provider: '云端服务',
    name: '清川 · 速答',
    description: '日常问答与标签分类',
    capabilities: ['文字', '分类'],
    context: '32K',
    price: '1 点 / 千字',
  },
  {
    id: 'river-pro',
    provider: '云端服务',
    name: '清川 · 专业',
    description: '长文研读与结构化抽取',
    capabilities: ['文档', '推理'],
    context: '128K',
    price: '5 点 / 千字',
  },
  {
    id: 'river-eye',
    provider: '云端服务',
    name: '清川 · 识图',
    capabilities: ['图片', '文字'],
    context: '64K',
    price: '3 点 / 张',
    status: 'busy',
  },
  {
    id: 'local',
    provider: '内网服务',
    name: '白露 · 基础',
    capabilities: ['文字', '文档'],
    context: '24K',
    price: '部门配额',
  },
  {
    id: 'local-lab',
    provider: '内网服务',
    name: '白露 · 实验',
    capabilities: ['文档', '推理'],
    status: 'offline',
  },
]
export default function ModelDirectory() {
  const [id, select] = useState('river-fast')
  const chosen = models.find((item) => item.id === id)!
  return (
    <Card style={frame}>
      <strong>工作空间 · 默认模型</strong>
      <ModelPicker items={models} selectedId={id} onSelect={select} />
      <span role="status" style={note}>
        示例配置 · {chosen.name} · {chosen.price}。模型及价格均为示例。
      </span>
    </Card>
  )
}
