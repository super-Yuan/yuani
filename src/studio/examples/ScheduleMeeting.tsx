import { useId, useState } from 'react'
import { Bell, CalendarDays, Clock3, PencilLine, Users } from 'lucide-react'
import { Badge, Button, Card, DatePicker, Dialog, Radio, Switch, Tabs } from '../../lib/Primitives.tsx'

function localDay(offset: number) {
  const now = new Date()
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + offset))
    .toISOString()
    .slice(0, 10)
}

export default function ScheduleMeeting() {
  const name = useId()
  const [saved, save] = useState(() => ({ date: localDay(1), place: '线上会议', remind: true }))
  const [draft, edit] = useState(saved)
  const [editing, showEditor] = useState(false)
  const [confirm, ask] = useState(false)
  const [scheduled, mark] = useState(false)
  const row = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' } as const
  const stack = { display: 'grid', gap: 16 }
  const muted = { ...row, fontSize: 13, color: 'var(--yuani-muted)' }
  return (
    <Card style={stack}>
      <div style={row}>
        <CalendarDays color="var(--yuani-primary)" size={20} />
        <strong style={{ fontSize: 17, marginRight: 'auto' }}>产品共创会</strong>
        <Badge tone={scheduled ? 'success' : 'warning'} role="status">
          {scheduled ? '已安排' : '待安排'}
        </Badge>
      </div>
      <Tabs
        aria-label="会议信息"
        variant="segmented"
        items={[
          {
            value: 'info',
            label: '会议概览',
            panel: (
              <div style={{ ...stack, gap: 12 }}>
                <span style={muted}>
                  <Clock3 size={16} />
                  {saved.date}　14:00 – 15:00
                </span>
                <span style={muted}>
                  <Users size={16} />
                  {saved.place} · 产品组 6 人
                </span>
                <span style={muted}>
                  <Bell size={16} />
                  {saved.remind ? '提前 15 分钟提醒' : '不提醒'}
                </span>
              </div>
            ),
          },
          {
            value: 'agenda',
            label: '议程',
            panel: (
              <div style={{ ...stack, gap: 12 }}>
                {['14:00　回顾用户反馈', '14:15　分组提出解决方案', '14:45　确定下一步计划'].map((topic) => (
                  <div style={muted} key={topic}>
                    {topic}
                  </div>
                ))}
              </div>
            ),
          },
        ]}
      />
      <Button
        onClick={() => {
          edit(saved)
          showEditor(true)
        }}
      >
        <PencilLine size={15} />
        {scheduled ? '修改安排' : '安排会议'}
      </Button>
      <Dialog
        mode="drawer"
        open={editing}
        onOpenChange={showEditor}
        title="安排会议"
        description="产品共创会 · 14:00 – 15:00"
        footer={
          <>
            <Button variant="secondary" onClick={() => showEditor(false)}>
              取消
            </Button>
            <Button onClick={() => ask(true)} disabled={!draft.date}>
              核对安排
            </Button>
          </>
        }
      >
        <div style={{ ...stack, gap: 24 }}>
          <div className="yuani-field">
            <label htmlFor={name}>会议日期</label>
            <DatePicker
              id={name}
              aria-label="会议日期"
              min={localDay(1)}
              clearable={false}
              value={draft.date}
              onChange={(date) => edit({ ...draft, date })}
            />
          </div>
          <div className="yuani-field" role="radiogroup" aria-label="会议地点">
            会议地点
            {['线上会议', '松间会议室'].map((place) => (
              <label key={place} style={row}>
                <Radio
                  name={name}
                  checked={draft.place === place}
                  value={place}
                  onChange={() => edit({ ...draft, place })}
                />
                {place}
              </label>
            ))}
          </div>
          <label style={{ ...row, justifyContent: 'space-between' }}>
            提前 15 分钟提醒
            <Switch checked={draft.remind} onChange={(e) => edit({ ...draft, remind: e.target.checked })} />
          </label>
        </div>
        <Dialog
          open={confirm}
          onOpenChange={ask}
          title="确认会议安排"
          description="仅更新当前示例，不会发送邀请。"
          footer={
            <>
              <Button variant="secondary" onClick={() => ask(false)}>
                返回修改
              </Button>
              <Button
                onClick={() => {
                  save(draft)
                  mark(true)
                  ask(false)
                  showEditor(false)
                }}
              >
                确认安排
              </Button>
            </>
          }
        >
          <div style={stack}>
            <strong>{draft.date}　14:00 – 15:00</strong>
            <span>
              {draft.place} · {draft.remind ? '提前 15 分钟提醒' : '不提醒'}
            </span>
          </div>
        </Dialog>
      </Dialog>
    </Card>
  )
}
