import { useState } from 'react'
import { Badge, Button, Card, Conversations, Segmented, Switch } from '../../lib/Primitives.tsx'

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

const records = [
  {
    id: '1',
    team: '产品',
    title: '登录体验',
    summary: '梳理验证码输入流程',
    time: '11:30',
    task: '补充粘贴验证码和倒计时结束时的交互说明。',
  },
  {
    id: '2',
    team: '运营',
    title: '活动海报',
    summary: '确认移动端展示尺寸',
    time: '10:15',
    task: '核对海报在不同手机屏幕上的裁切区域。',
  },
  {
    id: '3',
    team: '产品',
    title: '导出权限',
    summary: '调整默认勾选项',
    time: '昨天',
    task: '让用户在导出前确认所选字段。',
  },
  {
    id: '4',
    team: '运营',
    title: '用户回访',
    summary: '整理登录体验反馈',
    time: '周一',
    task: '邀请最近一周反馈登录问题的三名用户参加回访。',
  },
]
export default function SearchConversations() {
  const [team, choose] = useState('全部')
  const [pending, filter] = useState(false)
  const [done, mark] = useState(['3'])
  const [id, select] = useState('1')
  const visible = records.filter(
    (r) => (team === '全部' || r.team === team) && (!pending || !done.includes(r.id)),
  )
  const current = visible.find((r) => r.id === id) ?? visible[0]
  const items = visible.map((r) => ({
    ...r,
    summary: (done.includes(r.id) ? '已完成' : '待跟进') + ' · ' + r.summary,
  }))
  return (
    <Card style={frame}>
      <div style={row}>
        <Segmented options={['全部', '产品', '运营']} value={team} onChange={choose} />
        <label style={{ ...row, marginLeft: 'auto' }}>
          仅看待办
          <Switch checked={pending} onChange={(e) => filter(e.currentTarget.checked)} />
        </label>
      </div>
      <Conversations items={items} selectedId={current?.id} onSelect={select} />
      <div style={panel} aria-live="polite">
        {current ? (
          <>
            <div style={row}>
              <Badge tone="info">{current.team}</Badge>
              <strong style={{ marginRight: 'auto' }}>{current.title}</strong>
              <Button
                variant="secondary"
                onClick={() =>
                  mark(
                    done.includes(current.id) ? done.filter((x) => x !== current.id) : [...done, current.id],
                  )
                }
              >
                {done.includes(current.id) ? '重新打开' : '标记完成'}
              </Button>
            </div>
            <span>{current.task}</span>
          </>
        ) : (
          '当前团队的会话已处理完毕。关闭仅看待办，查看已完成事项。'
        )}
      </div>
    </Card>
  )
}
