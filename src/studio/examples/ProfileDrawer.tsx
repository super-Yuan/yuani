import { useId, useRef, useState } from 'react'
import { BriefcaseBusiness, Mail, PencilLine } from 'lucide-react'
import { Badge, Button, Card, Dialog, Input, Select } from '../../lib/Primitives.tsx'

const profile = { name: '林知夏', job: '产品设计师', team: '产品体验组' }

export default function ProfileDrawer() {
  const id = useId()
  const first = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [person, save] = useState(profile)
  const [draft, edit] = useState(profile)
  const invalid = !draft.name.trim() || !draft.job.trim()
  const edited =
    draft.name.trim() !== person.name || draft.job.trim() !== person.job || draft.team !== person.team
  const row = { display: 'flex', alignItems: 'center', gap: 10 } as const

  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <div style={row}>
        <span
          aria-hidden
          style={{
            display: 'grid',
            placeItems: 'center',
            flex: 'none',
            width: 52,
            height: 52,
            borderRadius: '50%',
            fontSize: 21,
            color: 'var(--yuani-primary)',
            background: 'var(--yuani-primary-soft)',
          }}
        >
          {Array.from(person.name)[0]}
        </span>
        <div style={{ marginRight: 'auto', overflowWrap: 'anywhere' }}>
          <strong style={{ fontSize: 17 }}>{person.name}</strong>
          <div style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>{person.job}</div>
        </div>
        <Badge tone="success" style={{ flex: 'none' }}>
          在职
        </Badge>
      </div>
      <div style={{ ...row, fontSize: 13 }}>
        <BriefcaseBusiness size={16} aria-hidden color="var(--yuani-muted)" />
        {person.team}
      </div>
      <div style={{ ...row, fontSize: 13 }}>
        <Mail size={16} aria-hidden color="var(--yuani-muted)" />
        lin@example.com
      </div>
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          borderTop: '1px solid var(--yuani-border)',
          paddingTop: 16,
          flexWrap: 'wrap',
        }}
      >
        <span role="status" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
          {person !== profile ? '资料已更新' : '团队成员'}
        </span>
        <Button
          variant="secondary"
          aria-haspopup="dialog"
          onClick={() => {
            edit(person)
            setOpen(true)
          }}
        >
          <PencilLine size={16} aria-hidden />
          编辑资料
        </Button>
      </div>
      <Dialog
        mode="drawer"
        open={open}
        onOpenChange={setOpen}
        title="编辑成员资料"
        description="保存后，新的资料会显示在成员卡片上。"
        initialFocus={first}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button type="submit" form={id} disabled={invalid || !edited}>
              保存资料
            </Button>
          </>
        }
      >
        <form
          id={id}
          style={{ display: 'grid', gap: 20 }}
          onSubmit={(event) => {
            event.preventDefault()
            if (invalid || !edited) return
            save({ ...draft, name: draft.name.trim(), job: draft.job.trim() })
            setOpen(false)
          }}
        >
          <label className="yuani-field">
            姓名
            <Input
              ref={first}
              required
              maxLength={20}
              value={draft.name}
              aria-invalid={!draft.name.trim()}
              onChange={(event) => edit({ ...draft, name: event.target.value })}
            />
            {!draft.name.trim() && <span role="alert">请填写姓名</span>}
          </label>
          <label className="yuani-field">
            职位
            <Input
              required
              maxLength={30}
              value={draft.job}
              aria-invalid={!draft.job.trim()}
              onChange={(event) => edit({ ...draft, job: event.target.value })}
            />
            {!draft.job.trim() && <span role="alert">请填写职位</span>}
          </label>
          <div className="yuani-field">
            <label htmlFor={id + '-team'}>所属团队</label>
            <Select
              id={id + '-team'}
              aria-label="所属团队"
              value={draft.team}
              onChange={(event) => edit({ ...draft, team: event.target.value })}
            >
              <option>产品体验组</option>
              <option>品牌设计组</option>
              <option>用户研究组</option>
            </Select>
          </div>
        </form>
      </Dialog>
    </Card>
  )
}
