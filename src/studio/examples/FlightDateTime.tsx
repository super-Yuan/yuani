import { useId, useState } from 'react'
import { Plane, Bell, BellOff, RotateCcw } from 'lucide-react'
import { Button, Card, DatePicker, Segmented, Switch, Typography } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

const flight = '2027-06-18T08:30'

export default function FlightDateTime() {
  const id = useId()
  const [when, change] = useState(flight)
  const [lead, select] = useState('2 小时')
  const [enabled, toggle] = useState(true)
  const alarm = new Date(Date.parse(when + 'Z') - Number(lead[0]) * 3600000)
    .toISOString()
    .slice(5, 16)
    .replace('T', ' ')
  const Icon = enabled ? Bell : BellOff
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
   .flight-route svg{animation:flight-approach .58s var(--yuani-ease-out)}
   .flight-alarm{animation:flight-tick .32s var(--yuani-ease-out)}
   @keyframes flight-approach {from{translate:-32px 6px;opacity:.15}}
   @keyframes flight-tick {from{translate:0 5px;opacity:.2}}
 }`}</style>
      <div style={row}>
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>航班提醒</strong>
        <Button
          variant="secondary"
          disabled={when === flight && lead === '2 小时' && enabled}
          onClick={() => {
            change(flight)
            select('2 小时')
            toggle(true)
          }}
        >
          <RotateCcw size={14} aria-hidden />
          恢复行程
        </Button>
      </div>
      <div
        style={{
          ...stack,
          gap: 12,
          padding: 16,
          borderRadius: 12,
          color: 'var(--yuani-primary-hover)',
          background: 'var(--yuani-primary-soft)',
        }}
      >
        <div
          style={{
            ...row,
            justifyContent: 'space-between',
            fontSize: 12,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <strong>YU 0716</strong>
          <span>
            {when.slice(5, 10)}　{when.slice(-5)}
          </span>
        </div>
        <div
          style={{
            display: 'grid',
            gap: 10,
            gridTemplateColumns: 'auto minmax(0,1fr) auto',
            alignItems: 'center',
          }}
        >
          <div>
            <strong style={{ fontSize: 22 }}>SHA</strong>
            <div>上海</div>
          </div>
          <span className="flight-route" style={{ ...row, gap: 6, flexWrap: 'nowrap' }} aria-hidden>
            <span style={{ borderTop: '1px dashed currentColor', flex: 1, opacity: 0.5 }} />
            <Plane size={21} key={when} style={{ rotate: '45deg' }} />
            <span style={{ borderTop: '1px dashed currentColor', flex: 1, opacity: 0.5 }} />
          </span>
          <div style={{ textAlign: 'right' }}>
            <strong style={{ fontSize: 22 }}>XMN</strong>
            <div>厦门</div>
          </div>
        </div>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>起飞时间</label>
        <DatePicker
          type="datetime"
          id={id}
          aria-label="起飞时间"
          min="2027-06-01T00:00"
          max="2027-08-31T23:55"
          value={when}
          onChange={change}
          minuteStep={5}
          clearable={false}
        />
      </div>
      <div style={row}>
        <span style={{ marginRight: 'auto' }}>提前提醒</span>
        <Switch checked={enabled} aria-label="开启提醒" onChange={(e) => toggle(e.target.checked)} />
      </div>
      <Segmented
        block
        aria-label="提前多久"
        value={lead}
        onChange={select}
        disabled={!enabled}
        options={['1 小时', '2 小时', '3 小时']}
      />
      <div role="status" style={{ ...row, color: enabled ? 'var(--yuani-primary)' : 'var(--yuani-muted)' }}>
        <Icon size={16} aria-hidden />
        <strong
          className="flight-alarm"
          key={enabled ? alarm : 'off'}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {enabled ? alarm + ' 提醒出发' : '提醒已暂停'}
        </strong>
      </div>
      <Typography tone="muted" variant="caption">
        按出发地时间预览，不会发送系统通知。
      </Typography>
    </Card>
  )
}
