import { useState } from 'react'
import { UserRound, Bell, LockKeyhole } from 'lucide-react'
import { Badge, Button, Card, Collapse, Input, Switch } from '../../lib/Primitives.tsx'

export default function ProfileCollapse() {
  const [saved, save] = useState({ name: '林沐', weekly: true })
  const [draft, edit] = useState(saved)
  const dirty = draft.name !== saved.name || draft.weekly !== saved.weekly
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ ...row, gap: 12 }}>
        <span
          aria-hidden
          style={{
            display: 'grid',
            placeItems: 'center',
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: 'var(--yuani-primary-soft)',
            color: 'var(--yuani-primary)',
            fontWeight: 600,
          }}
        >
          {Array.from(saved.name)[0]}
        </span>
        <div style={{ minWidth: 0, flex: 1, overflowWrap: 'anywhere' }}>
          <strong style={{ fontSize: 16 }}>{saved.name}</strong>
          <div style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>内容工作室</div>
        </div>
        <Badge tone={dirty ? 'warning' : 'success'} role="status">
          {dirty ? '未保存' : '已保存'}
        </Badge>
      </div>
      <Collapse
        aria-label="账户设置"
        defaultValue={['profile']}
        items={[
          {
            value: 'profile',
            title: (
              <span style={row}>
                <UserRound size={16} aria-hidden />
                个人资料
              </span>
            ),
            content: (
              <label className="yuani-field" style={{ display: 'grid', gap: 8 }}>
                显示名称
                <Input
                  maxLength={16}
                  placeholder="填写显示名称"
                  value={draft.name}
                  aria-invalid={!draft.name.trim()}
                  onChange={(e) => edit({ ...draft, name: e.target.value })}
                />
                {!draft.name.trim() && (
                  <small role="alert" style={{ color: 'var(--yuani-danger-text)' }}>
                    显示名称不能为空
                  </small>
                )}
              </label>
            ),
          },
          {
            value: 'notifications',
            title: (
              <span style={row}>
                <Bell size={16} aria-hidden />
                通知偏好
              </span>
            ),
            content: (
              <label style={{ ...row, justifyContent: 'space-between', cursor: 'pointer' }}>
                <span>接收每周摘要</span>
                <Switch
                  checked={draft.weekly}
                  onChange={(e) => edit({ ...draft, weekly: e.target.checked })}
                />
              </label>
            ),
          },
          {
            value: 'admin',
            title: (
              <span style={row}>
                <LockKeyhole size={16} aria-hidden />
                管理权限<Badge>仅管理员</Badge>
              </span>
            ),
            disabled: true,
            content: null,
          },
        ]}
      />
      <div style={{ ...row, justifyContent: 'flex-end' }}>
        <Button variant="secondary" disabled={!dirty} onClick={() => edit(saved)}>
          撤销
        </Button>
        <Button
          disabled={!dirty || !draft.name.trim()}
          onClick={() => {
            const next = { ...draft, name: draft.name.trim() }
            save(next)
            edit(next)
          }}
        >
          保存更改
        </Button>
      </div>
    </Card>
  )
}
