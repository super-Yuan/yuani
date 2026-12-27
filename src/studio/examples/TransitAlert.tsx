import { useState } from 'react'
import { TramFront, ArrowRight, Bell } from 'lucide-react'
import { Card, Alert, Button, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function TransitAlert() {
  const [open, show] = useState(true)
  const [alternate, take] = useState(false)
  const route = alternate ? ['图书馆', '文化宫', '青石桥', '音乐厅'] : ['图书馆', '河滨路', '音乐厅']
  const color = alternate ? 'var(--yuani-success-text)' : 'var(--yuani-primary)'
  return (
    <Card style={stack}>
      <div style={row}>
        <TramFront size={18} aria-hidden color={color} />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>周末出行</strong>
        <Badge tone={alternate ? 'success' : 'primary'}>
          {alternate ? '环线 · 26 分钟' : '2 号线 · 18 分钟'}
        </Badge>
      </div>
      <div style={{ ...row, justifyContent: 'space-between', gap: 8, padding: '12px 0' }}>
        <strong>图书馆</strong>
        <ArrowRight size={18} aria-hidden />
        <strong>音乐厅</strong>
      </div>
      <style>{`
 .transit-line{display:flex;align-items:flex-start;position:relative;isolation:isolate;font-size:12px;padding-block:10px}
 .transit-line::before{content:'';position:absolute;inset:15px 0 auto;height:3px;background:currentColor;z-index:-1}
 .transit-line>span{flex:1;text-align:center;color:var(--yuani-text)}
 .transit-line i{display:block;box-sizing:border-box;width:13px;height:13px;border:3px solid;margin:0 auto 10px;border-radius:50%;background:var(--yuani-surface)}
 @media(prefers-reduced-motion:no-preference){.transit-line::before{transform-origin:left;animation:transit-route .5s var(--yuani-ease-out)}.transit-line i{animation:transit-stop .32s var(--yuani-ease-out) both}@keyframes transit-route{from{scale:0 1}}@keyframes transit-stop{from{scale:0}}}
 `}</style>
      <div className="transit-line" key={route.length} style={{ color }}>
        {route.map((place, i) => (
          <span key={place}>
            <i style={{ borderColor: color, animationDelay: i * 85 + 'ms' }} />
            {place}
          </span>
        ))}
      </div>
      <Alert
        open={open}
        onOpenChange={show}
        closable
        tone={alternate ? 'success' : 'info'}
        title={alternate ? '已切换到环线' : '河滨路站周末不停靠'}
      >
        {alternate ? '途经青石桥，全程多用 8 分钟。' : '河滨路站维护中。若要在中途下车，可选择环线。'}
      </Alert>
      <div style={row}>
        {!open && (
          <Button variant="secondary" onClick={() => show(true)}>
            <Bell size={15} aria-hidden />
            查看提示
          </Button>
        )}
        <Button
          style={{ flex: '1 0 auto' }}
          onClick={() => {
            take(!alternate)
            show(true)
          }}
        >
          {alternate ? '返回原路线' : '改走环线'}
        </Button>
      </div>
    </Card>
  )
}
