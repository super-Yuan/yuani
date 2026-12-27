import { useState } from 'react'
import { Card, ModelPicker, PromptTemplate } from '../../lib/Primitives.tsx'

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

const options = [
  { id: 'demo-short', name: '流光 · 精简版', capabilities: ['摘要', '短文本'], provider: '示例模型' },
  { id: 'demo-pro', name: '流光 · 专业版', capabilities: ['推理', '长文本'], provider: '示例模型' },
]
export default function ModelPlayground() {
  const [model, select] = useState(options[0].id)
  const [request, preview] = useState('')
  return (
    <Card style={frame}>
      <strong>请求调试 · 本地预览</strong>
      <ModelPicker
        aria-label="请求模型"
        items={options}
        selectedId={model}
        onSelect={(id) => {
          select(id)
          preview('')
        }}
        searchable={false}
        compare={false}
      />
      <PromptTemplate
        defaultTemplate="把 {{反馈}} 归纳为问题与建议。"
        defaultValues={{ 反馈: '检索项目时，希望能保存筛选条件。' }}
        onTemplateChange={() => preview('')}
        onValuesChange={() => preview('')}
        applyLabel="预览请求"
        onApply={(content) =>
          preview(JSON.stringify({ model, messages: [{ role: 'user', content }] }, null, 2))
        }
      />
      {request ? (
        <pre
          role="status"
          style={{
            margin: 0,
            padding: 12,
            whiteSpace: 'pre-wrap',
            background: 'var(--yuani-canvas)',
            borderRadius: 'var(--yuani-radius-md)',
            fontSize: 'var(--yuani-text-sm)',
          }}
        >
          {request}
        </pre>
      ) : (
        <span style={note}>选择模型并核对文本后，预览请求体。本例不会访问外部接口。</span>
      )}
    </Card>
  )
}
