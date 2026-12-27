import { useState } from 'react'
import { History, ArrowDownUp, GitCommitHorizontal, Flag } from 'lucide-react'
import { Badge, Button, Card, EventTimeline, Switch } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

const releases = [
  { key: 1, title: '创建初稿', time: '09:10', description: '新建画册，导入 12 张底片。', major: true },
  { key: 2, title: '调整色调', time: '10:20', description: '降低高光，保留暗部细节。', major: false },
  { key: 3, title: '提交评审', time: '11:30', description: '完成排版，提交给主编。', major: true },
]
export default function VersionTimeline() {
  const [reverse, flip] = useState(true)
  const [major, filter] = useState(false)
  return (
    <Card style={{ ...stack, gap: 20 }}>
      <div style={row}>
        <History size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>画册修订</strong>
        <Button variant="secondary" onClick={() => flip(!reverse)}>
          <ArrowDownUp size={15} aria-hidden />
          {reverse ? '最新在前' : '最早在前'}
        </Button>
      </div>
      <EventTimeline
        aria-label="修订历史"
        reverse={reverse}
        items={releases
          .filter((x) => !major || x.major)
          .map((x) => ({
            ...x,
            icon: x.major ? <Flag /> : <GitCommitHorizontal />,
            tone: x.major ? 'primary' : 'neutral',
          }))}
      />
      <div style={{ ...row, borderTop: '1px solid var(--yuani-border)', paddingTop: 14 }}>
        <label style={{ ...row, cursor: 'pointer', marginRight: 'auto' }}>
          <Switch checked={major} onChange={(e) => filter(e.currentTarget.checked)} />
          只看里程碑
        </label>
        <Badge>{major ? 2 : 3} 条记录</Badge>
      </div>
    </Card>
  )
}
