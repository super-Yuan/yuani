import { useState } from 'react'
import { Music2, UsersRound } from 'lucide-react'
import { Card, Segmented, FunnelChart, Statistic } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const parts = [
  { name: '弦乐', values: [248, 185, 132, 98, 62] },
  { name: '管乐', values: [160, 138, 104, 74, 38] },
  { name: '打击乐', values: [92, 58, 46, 31, 12] },
]
const labels = ['报名', '交录音', '初筛', '合奏', '录取']
const colors = ['#33478d', '#4465ca', '#508fd5', '#2b9a9d', '#32b880']
const tips = ['已完成报名', '已递交录音', '已通过初筛', '已参加合奏', '收到入团邀请']

export default function AuditionFunnel() {
  const [section, choose] = useState(parts[0].name)
  const [stage, select] = useState(2)
  const { values } = parts.find((p) => p.name === section)!
  const data = labels.map((label, i) => ({ label, value: values[i], color: colors[i] }))
  return (
    <Card style={stack}>
      <div style={row}>
        <Music2 size={19} color="#354a94" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>青少年乐团 · 春季招募</strong>
        <Segmented
          options={parts.map((p) => p.name)}
          value={section}
          onChange={choose}
          aria-label="选择声部"
        />
      </div>
      <FunnelChart
        aria-label={section + '招募'}
        selected={stage}
        onSelect={select}
        data={data}
        unit=" 人"
        height={268}
      />
      <div
        style={{
          ...row,
          gap: 14,
          background: '#f0f5ff',
          padding: '14px 16px',
          borderRadius: 12,
          color: '#243f84',
        }}
      >
        <div style={{ display: 'grid', gap: 4, marginRight: 'auto' }}>
          <strong style={{ ...row, gap: 6 }}>
            <UsersRound size={17} aria-hidden />
            {section} · {tips[stage]}
          </strong>
          <span style={muted}>占该声部报名人数的 {((values[stage] / values[0]) * 100).toFixed(1)}%</span>
        </div>
        <Statistic value={values[stage]} suffix="人" valueStyle={{ color: '#243f84', fontSize: 24 }} />
      </div>
      <span style={muted}>每行百分比以上一轮为基准。点选阶段，查看该轮人数。</span>
    </Card>
  )
}
