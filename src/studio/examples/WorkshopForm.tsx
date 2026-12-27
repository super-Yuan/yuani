import { useState } from 'react'
import { Ticket, Paintbrush, RotateCcw } from 'lucide-react'
import { Form, FormField, Input, Select, Badge, Card, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const sessions = ['上午 10:00', '下午 14:30', '傍晚 17:00']
export default function WorkshopForm() {
  const [ticket, save] = useState<{ alias: string; slot: string }>()
  const [editing, edit] = useState(true)
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
   .workshop-ticket{animation:workshop-stamp .48s var(--yuani-ease-out)}
   .workshop-glaze{transform-origin:60px 90px;animation:workshop-sway .8s var(--yuani-ease-out)}
   @keyframes workshop-stamp {from{transform:rotate(-2deg) translateY(5px) scale(.97);opacity:.1}}
   @keyframes workshop-sway {0%{transform:rotate(-8deg)}60%{transform:rotate(3deg)}}
 }`}</style>
      <div style={row}>
        <Paintbrush size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>陶艺工坊</strong>
        <Badge tone={editing ? 'primary' : 'success'}>{editing ? '模拟报名' : '已报名'}</Badge>
      </div>
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          background: '#f9ead8',
          borderRadius: 12,
          padding: '14px 18px',
          color: '#603729',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'grid', gap: 6 }}>
          <strong style={{ fontSize: 18 }}>釉下的花园</strong>
          <span style={{ fontSize: 13 }}>周六 · 手绘花器</span>
        </div>
        <svg
          className="workshop-glaze"
          width="136"
          viewBox="0 0 142 92"
          style={{ flex: '1 0 72px', maxWidth: 136, marginLeft: 'auto' }}
          aria-hidden
        >
          <circle fill="#ffd28d" cx="100" cy="39" r="39" />
          <ellipse cx="70" cy="85" rx="67" ry="5" fill="#d08865" opacity=".38" />
          <path fill="#ca6847" d="M20 22h34l-4 18Q76 50 57 85H17Q-2 50 24 40Z" />
          <path
            stroke="#fbe1b8"
            fill="none"
            strokeWidth="3"
            d="M21 30h32M19 45h36M11 61q7-12 13 0t13 0 13 0 13 0M14 74h46"
          />
          <path fill="#315b81" d="M80 37h19l-2 20q26 7 9 28H73Q56 64 82 57Z" />
          <path d="M87 40Q88 24 65 12M94 40Q92 21 120 10" fill="none" stroke="#305d55" strokeWidth="2" />
          <path
            fill="#33786a"
            d="M81 23Q55 28 57 6Q74 4 81 23ZM99 23Q122 21 127 3Q108 1 99 23ZM99 24Q110 38 129 31Q117 19 99 24ZM89 29Q79 14 92 5Q101 17 89 29Z"
          />
          <path stroke="#fff3db" fill="none" strokeWidth="3" d="M78 68v8M90 64v16M102 68v8" />
        </svg>
      </div>
      {editing || !ticket ? (
        <Form
          aria-label="工坊报名"
          validate={(data) => ({
            alias:
              String(data.get('alias') ?? '').length > 0 && !String(data.get('alias')).trim()
                ? '昵称不能只包含空格。'
                : undefined,
          })}
          onFinish={(data) => {
            save({ alias: String(data.get('alias')).trim(), slot: String(data.get('slot')) })
            edit(false)
          }}
        >
          <FormField label="报名昵称" name="alias" required>
            <Input placeholder="填写活动名牌上的昵称" maxLength={12} defaultValue={ticket?.alias} />
          </FormField>
          <FormField label="选择时段" name="slot" required>
            <Select defaultValue={ticket?.slot ?? ''}>
              <option disabled value="">
                请选择到店时间
              </option>
              {sessions.map((slot) => (
                <option key={slot}>{slot}</option>
              ))}
            </Select>
          </FormField>
          <div style={row}>
            <Button type="reset" variant="secondary">
              <RotateCcw size={14} aria-hidden />
              重置
            </Button>
            <Button style={{ flex: '1 0 auto' }} type="submit">
              确认报名
            </Button>
          </div>
        </Form>
      ) : (
        <>
          <div
            role="status"
            className="workshop-ticket"
            style={{
              ...stack,
              padding: 16,
              border: '1px dashed var(--yuani-control-border)',
              borderRadius: 12,
            }}
          >
            <div style={row}>
              <Ticket aria-hidden size={19} color="var(--yuani-primary)" />
              <strong>工坊体验券</strong>
              <span style={{ marginLeft: 'auto' }}>{ticket.slot}</span>
            </div>
            <span>{ticket.alias}，已为你预留一个座位。</span>
            <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>仅供演示，无需到店。</span>
          </div>
          <Button variant="secondary" onClick={() => edit(true)}>
            修改报名
          </Button>
        </>
      )}
    </Card>
  )
}
