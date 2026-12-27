import { useState } from 'react'
import { RadioTower } from 'lucide-react'
import { Card, Segmented, FilePreview, Switch } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const docs = [
  {
    name: '晨间记录.csv',
    content:
      '采样点,水温 °C,盐度 ‰,记录员\n"东岸, 01",18.4,31.1,陈舟\n"西岸, 02",17.9,30.8,林溪\n防波堤,19.6,32.1,林溪\n浅滩,18.3,31.6,陈舟',
  },
  {
    name: '观测站.json',
    content: '{"名称":"岬角站","校准日期":"2027-05-09","设备":["温度计","盐度计"],"间隔分钟":30}',
  },
  {
    name: '校准说明.md',
    content:
      '## 岬角站 · 晨间采样\n\n> 每轮取样前，请先用样品水润洗采样瓶。\n\n1. 在同一深度取样。\n2. 记录**水温**和**盐度**。\n3. 结束后用清水冲洗探头。',
  },
]
export default function SurveyFiles() {
  const [tab, change] = useState('采样表')
  const [bad, toggle] = useState(false)
  const labels = ['采样表', '配置', '说明']
  const doc = docs[labels.indexOf(tab)]
  return (
    <Card style={grid}>
      <div style={row}>
        <RadioTower size={20} color="#078376" />
        <strong style={{ marginRight: 'auto' }}>岬角站档案</strong>
        <Segmented aria-label="选择档案" value={tab} options={labels} onChange={change} />
      </div>
      <FilePreview
        file={bad && tab === '配置' ? { ...doc, content: doc.content.slice(0, -1) } : doc}
        height={252}
      />
      {tab === '配置' ? (
        <label style={{ ...row, ...quiet }}>
          <Switch checked={bad} onChange={(e) => toggle(e.currentTarget.checked)} />
          模拟缺少右花括号
        </label>
      ) : (
        <span style={quiet}>点工具栏的代码图标，核对采样文件原文。</span>
      )}
    </Card>
  )
}
