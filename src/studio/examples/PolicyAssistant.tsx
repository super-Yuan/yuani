import { useState } from 'react'
import { Assistant, Button, Card, Segmented } from '../../lib/Primitives.tsx'

const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 'var(--yuani-space-4)',
  width: '100%',
  maxWidth: 510,
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--yuani-space-2)',
  flexWrap: 'wrap',
  fontSize: 'var(--yuani-text-sm)',
} as const
const panel = {
  display: 'grid',
  gap: 'var(--yuani-space-2)',
  fontSize: 'var(--yuani-text-sm)',
  background: 'var(--yuani-canvas)',
  borderRadius: 'var(--yuani-radius-md)',
  padding: 'var(--yuani-space-4)',
  lineHeight: 1.65,
  overflowWrap: 'anywhere',
} as const

const policies = [
  {
    id: 'D-01',
    team: '设计组',
    title: '设计稿交付',
    content: '交付时请附标注文件、图标资源和三档屏幕尺寸的预览图。',
    owner: '视觉设计负责人',
  },
  {
    id: 'D-02',
    team: '设计组',
    title: '设计评审',
    content: '评审前一天发出原型链接，注明需要讨论的交互细节。',
    owner: '交互设计负责人',
  },
  {
    id: 'E-01',
    team: '研发组',
    title: '代码交付',
    content: '交付前需通过自动化测试，提交变更清单和回滚说明。',
    owner: '研发负责人',
  },
  {
    id: 'E-02',
    team: '研发组',
    title: '技术评审',
    content: '评审时请出示接口变更、异常处理和兼容性验证结果。',
    owner: '测试负责人',
  },
]
export default function PolicyAssistant() {
  const [team, choose] = useState('设计组')
  const [selected, select] = useState('')
  const [read, mark] = useState<string[]>([])
  const docs = policies.filter((p) => p.team === team)
  const current = docs.find((p) => p.id === selected)
  return (
    <div style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>
          已读 {docs.filter((p) => read.includes(p.id)).length} / {docs.length}
        </strong>
        <Segmented
          options={['设计组', '研发组']}
          value={team}
          onChange={(v) => {
            choose(v)
            select('')
          }}
        />
      </div>
      <Assistant
        title={team + '工作规范'}
        records={docs}
        prompts={['交付', '评审']}
        selectedId={selected}
        onSourceSelect={select}
      />
      <Card style={panel}>
        {current ? (
          <div style={row}>
            <div style={{ marginRight: 'auto' }}>
              <strong>
                {current.id} · {current.title}
              </strong>
              <br />
              {current.owner}
            </div>
            <Button
              variant="secondary"
              onClick={() =>
                mark(read.includes(selected) ? read.filter((id) => id !== selected) : [...read, selected])
              }
            >
              {read.includes(selected) ? '撤销已读' : '标记已读'}
            </Button>
          </div>
        ) : (
          '切换团队后回答会同步更新。点击引用可查看负责人并标记已读。'
        )}
      </Card>
    </div>
  )
}
