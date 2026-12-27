import { Card, Tree } from '../../lib/Primitives.tsx'

export default function LazyLibrary() {
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <strong>团队资料库</strong>
      <Tree
        aria-label="团队资料库"
        items={[
          { value: 'design', label: '产品设计', lazy: true },
          { value: 'ops', label: '运营资料', lazy: true },
        ]}
        loadChildren={async (node) => {
          await new Promise((resolve) => setTimeout(resolve, 520))
          return ['工作计划', '会议记录', '项目复盘'].map((label, i) => ({
            value: node.value + '-' + i,
            label,
          }))
        }}
      />
    </Card>
  )
}
