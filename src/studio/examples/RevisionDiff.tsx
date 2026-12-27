import { useState } from 'react'
import { Button, Card, DiffViewer } from '../../lib/Primitives.tsx'

const initial = '植物拓印工作坊\n时间 6 月 14 日 14:00\n地点 二楼手作室\n费用 68 元 / 人\n请自带围裙。'
const draft =
  '植物拓印工作坊\n时间 6 月 15 日 14:30\n地点 二楼手作室\n费用 58 元 / 人\n材料由主办方提供。\n请自带围裙。'
export default function RevisionDiff() {
  const [accepted, accept] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <strong>工作坊通知校样</strong>
      <DiffViewer
        before={accepted ? draft : initial}
        after={draft}
        beforeLabel="发布稿"
        afterLabel="修订稿"
        defaultView="inline"
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
        <span role="status" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          {accepted ? '发布稿已更新' : '请核对时间与费用'}
        </span>
        <Button variant={accepted ? 'secondary' : 'primary'} onClick={() => accept(!accepted)}>
          {accepted ? '撤回修订' : '接受修订'}
        </Button>
      </div>
    </Card>
  )
}
