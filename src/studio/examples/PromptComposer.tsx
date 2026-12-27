import { useState } from 'react'
import { Card, PromptTemplate, Button } from '../../lib/Primitives.tsx'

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
const row = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } as const

const initial = '将 {{会议记录}} 整理为行动清单，列出负责人和交付时间。'
const sample = { 会议记录: '周安周三更新原型，张岚周五完成走查。' }
export default function PromptComposer() {
  const [template, edit] = useState(initial)
  const [values, fill] = useState<Record<string, string>>(sample)
  const [revision, reset] = useState(0)
  return (
    <Card style={frame}>
      <strong>会议纪要 · 模板编辑器</strong>
      <div style={row}>
        {['输出格式', '优先事项'].map((name) => (
          <Button
            key={name}
            variant="secondary"
            disabled={template.includes('{{' + name + '}}')}
            onClick={() => edit(template + '\n' + name + '为 {{' + name + '}}。')}
          >
            添加{name}
          </Button>
        ))}
        <Button
          variant="secondary"
          onClick={() => {
            edit(initial)
            fill(sample)
            reset(revision + 1)
          }}
        >
          恢复初稿
        </Button>
      </div>
      <PromptTemplate
        key={revision}
        template={template}
        values={values}
        onTemplateChange={edit}
        onValuesChange={fill}
      />
      <span style={note}>尝试加入新变量后直接复制，按提示补齐字段。删掉变量再添加时保留已填内容。</span>
    </Card>
  )
}
