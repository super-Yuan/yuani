import { useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { Badge, Button, Card, Checkbox } from '../../lib/Primitives.tsx'

const preferences = [
  { title: '有人提及我', detail: '在评论中被提及时立即提醒' },
  { title: '每周摘要', detail: '每周一汇总项目进展与待办事项' },
  { title: '系统安全通知', detail: '异地登录和密码变更提醒始终开启', required: true },
]

export default function NotificationPrefs() {
  const [saved, setSaved] = useState([true, false, true])
  const [draft, setDraft] = useState(saved)
  const [message, setMessage] = useState('已保存')
  const dirty = draft.some((value, i) => value !== saved[i])

  return (
    <Card className="yuani-notifications" role="group" aria-label="通知偏好" style={{ width: '100%' }}>
      <style>{`
        .yuani-notifications > div, .yuani-notifications label {
          display: flex; align-items: center; gap: var(--yuani-space-3);
        }
        .yuani-notifications > div { justify-content: space-between; margin-bottom: var(--yuani-space-2); }
        .yuani-notifications strong { font-size: var(--yuani-text-lg); }
        .yuani-notifications label { cursor: pointer; padding-block: 10px; font-weight: 550; }
        .yuani-notifications label:has(:disabled) { cursor: not-allowed; }
        .yuani-notifications label:has(:enabled):hover { color: var(--yuani-primary); }
        .yuani-notifications small {
          display: block; margin-top: var(--yuani-space-1);
          font-size: var(--yuani-text-sm); font-weight: 400; color: var(--yuani-muted);
        }
        .yuani-notifications svg { vertical-align: middle; margin-left: 6px; color: var(--yuani-muted); }
        .yuani-notifications > div:last-child {
          justify-content: flex-end; margin: var(--yuani-space-2) 0 0; flex-wrap: wrap;
          border-top: 1px solid var(--yuani-border); padding-top: var(--yuani-space-4);
        }
      `}</style>
      <div>
        <strong>通知偏好</strong>
        <Badge role="status" tone={dirty ? 'warning' : 'success'}>
          {dirty ? '未保存' : message}
        </Badge>
      </div>
      {preferences.map(({ title, detail, required }, index) => (
        <label key={title}>
          <Checkbox
            disabled={required}
            checked={draft[index]}
            onChange={(e) => {
              setDraft(draft.map((value, i) => (i === index ? e.target.checked : value)))
              setMessage('已恢复')
            }}
          />
          <span>
            {title}
            {required && <LockKeyhole size={13} aria-hidden />}
            <small>{detail}</small>
          </span>
        </label>
      ))}
      <div>
        <Button
          variant="secondary"
          disabled={!dirty}
          onClick={() => {
            setDraft(saved)
            setMessage('已恢复')
          }}
        >
          恢复设置
        </Button>
        <Button
          disabled={!dirty}
          onClick={() => {
            setSaved(draft)
            setMessage('已保存')
          }}
        >
          保存偏好
        </Button>
      </div>
    </Card>
  )
}
