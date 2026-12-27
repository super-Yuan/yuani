import { useState } from 'react'
import { Card, MessageList, Button } from '../../lib/Primitives.tsx'
const records = Array.from({ length: 600 }, (_, i) => ({
  id: 'm' + i,
  branch: i % 2 ? '运营组' : '设计组',
  group: '第 ' + (Math.floor(i / 20) + 1) + ' 轮',
  name: i % 4 < 2 ? '项目助理' : '评审员',
  content: '记录 ' + (i + 1) + ' · ' + (i % 4 < 2 ? '已整理项目说明' : '请核对版本与附件'),
  copyable: false,
}))
export default function BranchArchive() {
  const [id, select] = useState('m598')
  const [team, choose] = useState('设计组')
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Button
        variant="secondary"
        onClick={() => {
          select('m121')
          choose('运营组')
        }}
      >
        定位第 122 条
      </Button>
      <MessageList
        virtual
        searchable
        branch={team}
        onBranchChange={choose}
        items={records}
        selectedId={id}
        onSelect={select}
        height={360}
      />
      <small>已选中 · {id}</small>
    </Card>
  )
}
