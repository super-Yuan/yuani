import { useEffect, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { Button, Segmented, ToolCall, type ToolCallProps } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 464,
  minWidth: 0,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 16,
}
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 'var(--yuani-text-sm)', color: 'var(--yuani-muted)', lineHeight: 1.65 }
const times = ['09:30', '14:00', '16:30']
export default function ScheduleTool() {
  const [start, pick] = useState(times[1])
  const [status, setStatus] = useState<ToolCallProps['status']>('confirm')
  const busy = status === 'running'
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(() => setStatus('done'), 2200)
    return () => window.clearTimeout(timer)
  }, [busy])
  return (
    <div style={frame}>
      <div style={row}>
        <CalendarDays size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>周五 · 示例日历</strong>
        <span style={muted}>{status === 'done' ? '1 场会议' : '日程空闲'}</span>
      </div>
      <Segmented
        block
        options={times}
        value={start}
        aria-label="会议开始时间"
        disabled={status !== 'confirm'}
        onChange={pick}
      />
      <ToolCall
        name="添加设计评审"
        status={status}
        description="仅更新当前示例日历，不会发送邀请。"
        params={{ 时间: '周五 ' + start, 时长: '30 分钟', 地点: '映月会议室' }}
        result={
          busy
            ? '正在添加日程…'
            : status === 'done'
              ? '已安排周五 ' + start + ' 的设计评审。'
              : status === 'rejected'
                ? '没有更改日历。'
                : undefined
        }
        confirmLabel="添加到日历"
        onConfirm={() => setStatus('running')}
        onCancel={() => setStatus('confirm')}
        onReject={() => setStatus('rejected')}
      />
      {(status === 'done' || status === 'rejected') && (
        <Button
          variant="secondary"
          onClick={() => {
            pick(times[1])
            setStatus('confirm')
          }}
        >
          重置日程
        </Button>
      )}
    </div>
  )
}
