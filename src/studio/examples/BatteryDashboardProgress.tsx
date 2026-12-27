import { useState } from 'react'
import { BatteryCharging, Minus, Plus } from 'lucide-react'
import { Badge, Button, Card, Progress } from '../../lib/Primitives.tsx'

export default function BatteryDashboardProgress() {
  const [level, setLevel] = useState(60)
  const [online, connect] = useState(true)
  const tone = level <= 20 ? 'danger' : level < 50 ? 'warning' : 'success'
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <BatteryCharging size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>户外电源</strong>
        <Badge tone={online ? tone : 'neutral'}>
          {!online ? '已离线' : level <= 20 ? '电量不足' : '已连接'}
        </Badge>
      </div>
      <div
        style={{
          display: 'grid',
          justifyItems: 'center',
          background: 'var(--yuani-canvas)',
          borderRadius: 12,
          padding: 16,
          gap: 8,
        }}
      >
        <Progress
          mode="dashboard"
          aria-label="剩余电量"
          value={online ? level : undefined}
          tone={online ? tone : 'primary'}
          showLabel={online}
          style={{ width: 144 }}
        />
        <span role="status">{online ? '剩余 ' + level * 5 + ' / 500 Wh' : '等待设备连接'}</span>
      </div>
      <div style={row}>
        <Button
          style={{ flex: '1 0 auto' }}
          disabled={!online || level === 100}
          onClick={() => setLevel(level + 10)}
        >
          <Plus size={15} aria-hidden /> 充电
        </Button>
        <Button variant="secondary" disabled={!online || !level} onClick={() => setLevel(level - 10)}>
          <Minus size={15} aria-hidden /> 放电
        </Button>
        <Button variant="secondary" onClick={() => connect(!online)}>
          {online ? '断开' : '重连'}
        </Button>
      </div>
    </Card>
  )
}
