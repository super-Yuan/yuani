import { useId, useState } from 'react'
import { Bell, Mail, MessageSquare, Moon } from 'lucide-react'
import { Badge, Card, Switch } from '../../lib/Primitives.tsx'

export default function QuietHours() {
  const id = useId()
  const [quiet, setQuiet] = useState(false)
  const [chat, setChat] = useState(true)
  const [email, setEmail] = useState(false)
  const channels = [
    { Icon: MessageSquare, name: '消息提醒', checked: chat, change: setChat },
    { Icon: Mail, name: '邮件提醒', checked: email, change: setEmail },
  ]
  const enabled = channels.filter((item) => item.checked).length
  const Icon = quiet ? Moon : Bell

  return (
    <Card className="quiet-hours" role="group" aria-label="消息通知">
      <style>{`
        .quiet-hours label, .quiet-hours > div {
          display: flex; align-items: center; gap: 10px;
        }
        .quiet-hours > div { margin-bottom: 12px; flex-wrap: wrap; }
        .quiet-hours label { min-height: 50px; cursor: pointer; }
        .quiet-hours label + label { border-top: 1px solid var(--yuani-border); }
        .quiet-hours label:has(:disabled) { color: var(--yuani-muted); cursor: not-allowed; }
        .quiet-hours label svg { color: var(--yuani-muted); }
        .quiet-hours label input, .quiet-hours .yuani-badge { margin-left: auto; }
        .quiet-hours small { display: block; font-size: var(--yuani-text-sm); color: var(--yuani-muted);
          line-height: 1.7; margin: 4px 0 16px; }
        @media (prefers-reduced-motion: no-preference) {
          .quiet-hours > div svg { animation: quiet-icon var(--yuani-duration-slow) var(--yuani-ease-out); }
          .quiet-hours label { transition: color var(--yuani-duration-base); }
          @keyframes quiet-icon { from { opacity: .2; rotate: -22deg; scale: .7; } }
        }
      `}</style>
      <div>
        <Icon size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16 }}>消息通知</strong>
        <Badge role="status" tone={quiet ? 'primary' : enabled ? 'success' : 'neutral'}>
          {quiet ? '已暂停' : enabled ? enabled + ' 个渠道开启' : '未开启提醒'}
        </Badge>
      </div>
      <label>
        免打扰
        <Switch aria-describedby={id} checked={quiet} onChange={(e) => setQuiet(e.currentTarget.checked)} />
      </label>
      <small id={id}>
        {quiet ? '所有提醒已暂停，关闭免打扰即可恢复原设置。' : '开启后暂停所有提醒，保留下方渠道偏好。'}
      </small>
      {channels.map(({ Icon, name, checked, change }) => (
        <label key={name}>
          <Icon size={16} aria-hidden />
          {name}
          <Switch checked={checked} disabled={quiet} onChange={(e) => change(e.currentTarget.checked)} />
        </label>
      ))}
    </Card>
  )
}
