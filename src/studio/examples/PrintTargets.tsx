import { useState } from 'react'
import { Stamp } from 'lucide-react'
import { Card, Segmented, BulletChart, Slider, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const paper = { 棉纸: [86, 93, 74], 宣纸: [78, 84, 94], 竹纸: [92, 76, 86] }
export default function PrintTargets() {
  const [stock, set] = useState<keyof typeof paper>('棉纸'),
    [target, adjust] = useState(85),
    [index, pick] = useState(0)
  const data = ['制版', '套印', '装裱'].map((label, i) => ({
    label,
    value: paper[stock][i],
    target,
    color: paper[stock][i] >= target ? '#0b8178' : '#bb6536',
  }))
  const item = data[index]
  return (
    <Card style={grid}>
      <div style={row}>
        <Stamp size={20} color="#aa4b32" />
        <strong style={{ marginRight: 'auto' }}>版画工坊</strong>
        <Segmented
          options={Object.keys(paper)}
          value={stock}
          onChange={(v) => set(v as keyof typeof paper)}
          aria-label="纸材"
        />
      </div>
      <div style={panel}>
        <div style={{ display: 'grid', gap: 3 }}>
          <span style={quiet}>达标工序</span>
          <Statistic
            value={data.filter((d) => d.value >= target).length}
            suffix="/ 3"
            valueStyle={{ fontSize: 24 }}
            duration={380}
          />
        </div>
        <div style={{ display: 'grid', gap: 5 }}>
          <strong>
            {item.label} · {item.value}%
          </strong>
          <span style={quiet}>
            {item.value === target
              ? '刚好达标'
              : (item.value > target ? '高于' : '低于') +
                '目标 ' +
                Math.abs(item.value - target) +
                ' 个百分点'}
          </span>
        </div>
      </div>
      <BulletChart
        data={data}
        max={100}
        unit="%"
        selected={index}
        onSelect={pick}
        height={225}
        ranges={[target - 15, target]}
        colors={['#f7eee6', '#f3e1c7', '#cce8df']}
        targetColor="#6e4229"
        aria-label="各工序成品率"
      />
      <div style={row}>
        <strong>目标成品率 · {target}%</strong>
        <span style={quiet}>对比纸材与达标工序</span>
      </div>
      <Slider min={60} max={100} step={1} value={target} aria-label="目标成品率" onChange={adjust} />
    </Card>
  )
}
