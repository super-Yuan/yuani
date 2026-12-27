import { useState } from 'react'
import { Button, Card, DiffViewer } from '../../lib/Primitives.tsx'

const live = '创建项目\n请输入名称。\n确认\n取消'
export default function LocaleDiff() {
  const [copy, edit] = useState('新建项目\n请输入项目名称。\n立即创建\n取消')
  return (
    <Card style={{ display: 'grid', gap: 12, minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
        <strong>界面文案</strong>
        <Button variant="secondary" disabled={copy === live} onClick={() => edit(live)}>
          还原线上版
        </Button>
      </div>
      <textarea
        aria-label="待审文案"
        className="yuani-input"
        rows={4}
        style={{ resize: 'vertical', width: '100%' }}
        value={copy}
        onChange={(e) => edit(e.currentTarget.value)}
      />
      <DiffViewer
        before={live}
        after={copy}
        beforeLabel="线上版"
        afterLabel="待审稿"
        collapseUnchanged={false}
      />
    </Card>
  )
}
