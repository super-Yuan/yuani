import { useState } from 'react'
import { Users, Ticket, ArrowLeft } from 'lucide-react'
import { Avatar, Button, Card, Grid, Input, Typography, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const initial = ['林禾', '乔安']
const tones = ['success', 'primary', 'warning'] as const

export default function InviteTags() {
  const [names, change] = useState(initial)
  const [guests, print] = useState<string[]>()
  return (
    <Card style={stack}>
      <div style={row}>
        <Users size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>邀请名单</strong>
        <Badge tone="primary">{names.length} / 6 人</Badge>
      </div>
      <div style={{ ...row, padding: 16, borderRadius: 12, background: 'var(--yuani-canvas)' }}>
        <div style={{ ...stack, gap: 6, marginRight: 'auto' }}>
          <Typography variant="subtitle">夏夜读书会</Typography>
          <Typography variant="caption" tone="muted">
            周五 19:00 · 玻璃花房
          </Typography>
        </div>
        <Ticket size={24} color="var(--yuani-muted)" aria-hidden />
      </div>
      {guests ? (
        <>
          <Grid columns={{ base: 1, sm: 2 }} gap={12}>
            {guests.map((name, i) => (
              <div
                key={name}
                style={{
                  ...stack,
                  textAlign: 'center',
                  gap: 8,
                  justifyItems: 'center',
                  padding: 14,
                  borderRadius: 10,
                  border: '1px dashed var(--yuani-control-border)',
                }}
              >
                <Typography variant="caption" tone="muted">
                  第 0{i + 1} 席
                </Typography>
                <Avatar size={32} name={name} tone={tones[i % 3]} />
                <strong style={{ fontSize: 17, overflowWrap: 'anywhere', maxWidth: '100%' }}>{name}</strong>
              </div>
            ))}
          </Grid>
          <Button variant="secondary" onClick={() => print(undefined)}>
            <ArrowLeft size={15} aria-hidden />
            编辑名单
          </Button>
        </>
      ) : (
        <form
          style={stack}
          onSubmit={(e) => {
            e.preventDefault()
            print(new FormData(e.currentTarget).getAll('guest').map(String))
          }}
        >
          <div className="yuani-field">
            来宾姓名
            <Input
              mode="tags"
              name="guest"
              aria-label="来宾姓名"
              placeholder="输入姓名按回车添加"
              value={names}
              onChange={change}
              maxLength={12}
              maxCount={6}
            />
          </div>
          <Typography variant="caption" tone="muted">
            每位来宾按回车确认，仅在本页生成座签。
          </Typography>
          <Button type="submit" disabled={names.length === 0}>
            生成座签
          </Button>
        </form>
      )}
    </Card>
  )
}
