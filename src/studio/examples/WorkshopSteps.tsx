import { useId, useState } from 'react'
import { CalendarDays, CircleCheck, Ticket } from 'lucide-react'
import { Badge, Button, Card, Input, Radio, Steps } from '../../lib/Primitives.tsx'

const sessions = ['上午场 10:00', '下午场 14:00']
const stages = ['选择场次', '报名信息', '核对报名'].map((title) => ({ title }))

export default function WorkshopSteps() {
  const group = useId()
  const [step, go] = useState(0)
  const [session, choose] = useState(sessions[0])
  const [name, edit] = useState('林沐')
  const complete = step === stages.length
  const row = { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' } as const
  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <style>{`
    .workshop-session{flex:1 1 132px;display:flex;align-items:center;gap:8px;border:1px solid var(--yuani-border);padding:12px;border-radius:10px;cursor:pointer}
    .workshop-session:has(:checked){background:var(--yuani-primary-soft);border-color:var(--yuani-primary)}
    .workshop-session small{display:block;margin-top:3px;color:var(--yuani-muted)}
    @media(prefers-reduced-motion:no-preference){
      .workshop-session{transition:border-color .2s,background-color .2s}
      .workshop-detail{animation:workshop-arrive var(--yuani-duration-slow) var(--yuani-ease-out)}
      @keyframes workshop-arrive {from{opacity:.25;translate:0 5px}}
    }
   `}</style>
      <div style={row}>
        <Ticket aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>版画体验课</strong>
        <Badge tone={complete ? 'success' : 'primary'} role="status">
          {complete ? '已报名' : '周六 · 90 分钟'}
        </Badge>
      </div>
      <Steps items={stages} aria-label="活动报名" current={step} />
      <div
        className="workshop-detail"
        key={step}
        style={{ display: 'grid', minHeight: 74, alignItems: 'center' }}
      >
        {step === 0 && (
          <div role="radiogroup" aria-label="体验场次" style={row}>
            {sessions.map((time, i) => (
              <label key={time} className="workshop-session">
                <Radio
                  name={group}
                  value={time}
                  aria-label={time}
                  checked={time === session}
                  onChange={() => choose(time)}
                />
                <span>
                  {time}
                  <small>还剩 {i === 0 ? 3 : 5} 席</small>
                </span>
              </label>
            ))}
          </div>
        )}
        {step === 1 && (
          <label className="yuani-field" style={{ gap: 8 }}>
            参加者姓名
            <Input
              placeholder="填写姓名"
              maxLength={12}
              value={name}
              onChange={(e) => edit(e.target.value)}
            />
          </label>
        )}
        {step >= 2 && (
          <div style={{ ...row, gap: 12, background: 'var(--yuani-canvas)', padding: 14, borderRadius: 10 }}>
            {complete ? (
              <CircleCheck color="var(--yuani-success-text)" aria-hidden size={22} />
            ) : (
              <CalendarDays color="var(--yuani-primary)" aria-hidden size={22} />
            )}
            <div>
              <strong>
                {name.trim()} · {session}
              </strong>
              <div style={{ marginTop: 4, fontSize: 12, color: 'var(--yuani-muted)' }}>
                {complete ? '模拟报名成功 · 体验券 0816' : '周六 · 二楼版画工作室'}
              </div>
            </div>
          </div>
        )}
      </div>
      <div style={{ ...row, justifyContent: 'flex-end' }}>
        {!complete && (
          <Button variant="secondary" disabled={step === 0} onClick={() => go(step - 1)}>
            上一步
          </Button>
        )}
        <Button disabled={step === 1 && !name.trim()} onClick={() => go(complete ? 0 : step + 1)}>
          {complete ? '修改报名' : step === 2 ? '确认报名' : '下一步'}
        </Button>
      </div>
    </Card>
  )
}
