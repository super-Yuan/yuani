import { useState } from 'react'
import { Music2, Armchair, Check } from 'lucide-react'
import { Badge, Button, Card, Popover } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const reserved = ['A2', 'A3', 'B6', 'C1', 'C4']
const rates = { A: 280, B: 220, C: 160 }
export default function SeatPopover() {
  const [selected, choose] = useState('')
  const [open, toggle] = useState('')
  return (
    <Card style={stack}>
      <style>{`
   .chamber-seat{display:grid;place-items:center;border-radius:9px 9px 5px 5px;cursor:pointer;width:100%;height:34px;padding:0;border:1px solid var(--yuani-border);border-bottom-width:3px;font:inherit;font-size:13px;background:var(--yuani-surface);color:var(--yuani-text)}
   .chamber-seat:disabled{cursor:not-allowed;background:var(--yuani-border);color:var(--yuani-muted)}
   .chamber-seat:enabled:hover,.chamber-seat[aria-expanded=true]{border-color:var(--yuani-primary);color:var(--yuani-primary);background:var(--yuani-primary-soft)}
   .chamber-seat[aria-pressed=true]:enabled{border-color:var(--yuani-primary);color:var(--yuani-on-primary);background:var(--yuani-primary)}
   .chamber-seat:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:2px}
   @media(prefers-reduced-motion:no-preference){
    .chamber-seat{transition:background-color .22s,border-color .22s,color .22s,translate .32s var(--yuani-ease-out)}
    .chamber-seat:enabled:hover,.chamber-seat[aria-expanded=true]{translate:0 -3px}
    .chamber-seat[aria-pressed=true] svg{animation:chamber-check .35s var(--yuani-ease-out)}
    @keyframes chamber-check{from{opacity:0;scale:.5}60%{scale:1.12}}
   }`}</style>
      <div style={row}>
        <Music2 size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>弦乐四重奏</strong>
        <Badge tone="info">室内乐厅</Badge>
      </div>
      <div
        style={{
          textAlign: 'center',
          margin: '6px auto 0',
          width: '84%',
          borderTop: '3px solid var(--yuani-primary)',
          borderRadius: '50% 50% 0 0',
          background: 'linear-gradient(var(--yuani-primary-soft),transparent)',
          paddingTop: 10,
          ...muted,
        }}
      >
        舞台
      </div>
      {(['A', 'B', 'C'] as const).map((zone) => (
        <div
          key={zone}
          style={{
            display: 'grid',
            gap: 6,
            gridTemplateColumns: '16px repeat(6,minmax(0,1fr))',
            alignItems: 'center',
          }}
        >
          <strong style={muted}>{zone}</strong>
          {[1, 2, 3, 4, 5, 6].map((number) => {
            const seat = zone + number
            const sold = reserved.includes(seat)
            const active = seat === selected
            return (
              <Popover
                key={seat}
                title="座位详情"
                width={240}
                disabled={sold}
                open={open === seat}
                onOpenChange={(show) => toggle((prev) => (show ? seat : prev === seat ? '' : prev))}
                content={(close) => (
                  <span style={{ ...stack, gap: 12 }}>
                    <span style={row}>
                      <Armchair size={18} color="var(--yuani-primary)" aria-hidden />
                      <strong>
                        {zone} 排 {number} 座
                      </strong>
                      <span style={{ marginLeft: 'auto' }}>¥{rates[zone]}</span>
                    </span>
                    <span style={muted}>
                      {number <= 2 ? '左侧' : number >= 5 ? '右侧' : '正中'} ·{' '}
                      {zone === 'A' ? '近台区' : zone === 'B' ? '中区' : '后区'}
                    </span>
                    <Button
                      variant={active ? 'secondary' : 'primary'}
                      onClick={() => {
                        choose(active ? '' : seat)
                        close()
                      }}
                    >
                      {active ? '取消选座' : '选择此座'}
                    </Button>
                  </span>
                )}
              >
                <button
                  type="button"
                  className="chamber-seat"
                  aria-pressed={active}
                  aria-label={seat + (sold ? ' 已售' : ' 座位')}
                >
                  {active ? <Check size={16} aria-hidden /> : number}
                </button>
              </Popover>
            )
          })}
        </div>
      ))}
      <div
        style={{
          ...row,
          borderTop: '1px solid var(--yuani-border)',
          paddingTop: 14,
          justifyContent: 'space-between',
        }}
      >
        <span style={muted}>灰色为已售座位</span>
        <span role="status">
          {selected ? (
            <Badge tone="primary">
              已选 {selected} · ¥{rates[selected[0] as keyof typeof rates]}
            </Badge>
          ) : (
            '点击查看座位'
          )}
        </span>
      </div>
    </Card>
  )
}
