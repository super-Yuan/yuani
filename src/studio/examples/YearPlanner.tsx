import { Card, Calendar } from '../../lib/Primitives.tsx'

export default function YearPlanner() {
  const events = ['02', '03', '05', '07', '09', '10', '11'].map((month, i) => ({
    id: month,
    title: ['选题', '走访', '初审', '录制', '剪辑', '复核', '首映'][i],
    start: '2026-' + month + '-10',
    end: '2026-' + month + '-' + (12 + i),
  }))
  return (
    <Card style={{ display: 'grid', gap: 12, minWidth: 0 }}>
      <strong>纪录片 · 2026 制作计划</strong>
      <span>色块表示有安排的日期，选择月份查看具体日程。</span>
      <Calendar mode="schedule" events={events} defaultValue="2026-07-10" defaultView="year" />
    </Card>
  )
}
