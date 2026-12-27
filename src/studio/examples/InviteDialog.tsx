import { useId, useRef, useState } from 'react'
import { CheckCircle2, UserRoundPlus } from 'lucide-react'
import { Badge, Button, Card, Dialog, Input, Select } from '../../lib/Primitives.tsx'

const members = [
  ['林沐', '负责人', '#dfeaff'],
  ['夏妍', '编辑者', '#d5f7ef'],
  ['许舟', '查看者', '#ece5ff'],
]

export default function InviteDialog() {
  const form = useId()
  const email = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [invites, invite] = useState<{ email: string; role: string }[]>([])
  const [error, warn] = useState('')
  const row = { display: 'flex', alignItems: 'center', gap: 10 } as const

  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>设计协作组</strong>
        <Badge tone="primary">{members.length} 名成员</Badge>
      </div>
      {members.map(([name, role, background]) => (
        <div key={name} style={row}>
          <span
            aria-hidden
            style={{
              display: 'grid',
              placeItems: 'center',
              width: 32,
              height: 32,
              background,
              borderRadius: '50%',
            }}
          >
            {name[0]}
          </span>
          {name}
          <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--yuani-muted)' }}>{role}</span>
        </div>
      ))}
      <div
        style={{
          ...row,
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          paddingTop: 16,
          borderTop: '1px solid var(--yuani-border)',
        }}
      >
        <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)', overflowWrap: 'anywhere' }}>
          {invites.length ? (
            <>
              <CheckCircle2
                size={15}
                aria-hidden
                color="var(--yuani-success-text)"
                style={{ verticalAlign: '-3px' }}
              />{' '}
              {invites.length} 条邀请待接受
              <br />
              {invites[0].email} · {invites[0].role}
            </>
          ) : (
            '仅成员可访问'
          )}
        </span>
        <Button
          aria-haspopup="dialog"
          onClick={() => {
            email.current?.form?.reset()
            warn('')
            setOpen(true)
          }}
        >
          <UserRoundPlus size={16} aria-hidden />
          邀请协作者
        </Button>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="邀请协作者"
        description="为新成员设置访问权限。本示例不会发送真实邮件。"
        initialFocus={email}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button type="submit" form={form}>
              创建邀请
            </Button>
          </>
        }
      >
        <form
          id={form}
          noValidate
          style={{ display: 'grid', gap: 20 }}
          onSubmit={(event) => {
            event.preventDefault()
            const field = email.current!
            const address = field.value.trim()
            const message = !field.validity.valid
              ? '请输入有效的邮箱地址'
              : invites.some((item) => item.email.toLowerCase() === address.toLowerCase())
                ? '该邮箱已有待接受的邀请'
                : ''
            if (message) {
              warn(message)
              field.focus()
              return
            }
            const role = String(new FormData(event.currentTarget).get('role'))
            invite([{ email: address, role }, ...invites])
            setOpen(false)
          }}
        >
          <div className="yuani-field">
            <label htmlFor={form + '-email'}>成员邮箱</label>
            <Input
              id={form + '-email'}
              ref={email}
              type="email"
              required
              autoComplete="off"
              placeholder="name@example.com"
              aria-invalid={!!error}
              aria-describedby={error ? form + '-error' : undefined}
              onChange={() => warn('')}
            />
            {error && (
              <span id={form + '-error'} role="alert">
                {error}
              </span>
            )}
          </div>
          <div className="yuani-field">
            <label htmlFor={form + '-role'}>成员角色</label>
            <Select id={form + '-role'} name="role" aria-label="成员角色">
              <option>查看者</option>
              <option>编辑者</option>
            </Select>
          </div>
        </form>
      </Dialog>
    </Card>
  )
}
