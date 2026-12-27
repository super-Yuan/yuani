import { useId, useState } from 'react'
import { CalendarCheck2, Check } from 'lucide-react'
import { Badge, Button, Card, DatePicker, Progress } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const quota = 5

export default function LeaveRange() {
  const id = useId()
  const [dates, setDates] = useState<[string, string] | null>(['2026-09-04', '2026-09-08'])
  const [submitted, submit] = useState(false)
  let days = 0,
    weekends = 0
  if (dates) {
    for (let day = Date.parse(dates[0]); day <= Date.parse(dates[1]); day += 86400000) {
      const weekday = new Date(day).getUTCDay()
      if (weekday === 0 || weekday === 6) weekends++
      else days++
    }
  }
  const warning =
    days > quota ? '超出余额 ' + (days - quota) + ' 天' : dates && days === 0 ? '所选日期均为周末' : ''
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 18 }}>
      <div style={row}>
        <CalendarCheck2 size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginInlineEnd: 'auto' }}>年假申请</strong>
        <Badge tone={submitted ? 'success' : 'primary'}>
          {submitted ? '已登记' : '可休 ' + quota + ' 天'}
        </Badge>
      </div>
      <div className="yuani-field">
        <label htmlFor={id}>休假日期</label>
        <DatePicker
          type="daterange"
          id={id}
          disabled={submitted}
          min="2026-09-01"
          max="2026-09-30"
          value={dates}
          onChange={setDates}
          aria-invalid={!!warning}
          aria-describedby={id + '-hint'}
        />
      </div>
      <div
        style={{ display: 'grid', gap: 12, padding: 16, background: 'var(--yuani-canvas)', borderRadius: 10 }}
      >
        <div style={row}>
          <strong style={{ marginInlineEnd: 'auto' }}>扣除 {days} 天</strong>
          <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>跳过 {weekends} 天周末</span>
        </div>
        <Progress
          aria-label="年假用量"
          value={days}
          max={quota}
          tone={warning ? 'warning' : 'primary'}
          showLabel={false}
        />
        <span
          role="status"
          id={id + '-hint'}
          style={{ color: warning ? 'var(--yuani-danger-text)' : 'var(--yuani-muted)', fontSize: 13 }}
        >
          {warning ||
            (!dates
              ? '请选择 9 月的休假日期'
              : (submitted ? '已在本页登记，' : '申请后') + '剩余 ' + (quota - days) + ' 天年假')}
        </span>
      </div>
      <div style={{ ...row, justifyContent: 'flex-end' }}>
        {submitted ? (
          <Button variant="secondary" onClick={() => submit(false)}>
            修改日期
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={() => setDates(['2026-09-07', '2026-09-11'])}>
              休满一周
            </Button>
            <Button disabled={!dates || !!warning} onClick={() => submit(true)}>
              <Check size={16} aria-hidden />
              模拟提交
            </Button>
          </>
        )}
      </div>
    </Card>
  )
}
