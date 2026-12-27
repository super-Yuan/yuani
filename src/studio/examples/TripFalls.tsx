import { useState } from 'react'
import { TrainFront, Minus, Plus } from 'lucide-react'
import {
  Card,
  Button,
  WaterfallChart,
  Segmented,
  Statistic,
  type WaterfallStep,
} from '../../lib/Primitives.tsx'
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

export default function TripFalls() {
  const [route, change] = useState('海岸线')
  const [nights, set] = useState(3)
  const [index, pick] = useState(5)
  const [fare, night, meal] = route === '海岸线' ? [540, 310, 95] : [275, 195, 70]
  const expenses = [fare, night * nights, meal * (nights + 1)]
  const data: WaterfallStep[] = [
    { label: '预算', kind: 'total' },
    { label: '交通', value: -fare },
    { label: '住宿', value: -expenses[1] },
    { label: '餐食', value: -expenses[2] },
    { label: '补贴', value: 150 },
    { label: '结余', kind: 'total' },
  ]
  const balance = 2150 - expenses.reduce((n, v) => n + v, 0)
  const picked = data[index].value ?? (index === 0 ? 2000 : balance)
  return (
    <Card style={grid}>
      <div style={row}>
        <TrainFront size={19} />
        <strong style={{ marginRight: 'auto' }}>远行手账</strong>
        <Segmented aria-label="路线" options={['海岸线', '山野线']} value={route} onChange={change} />
      </div>
      <div style={panel}>
        <div>
          <span style={quiet}>{balance < 0 ? '预计超支' : '预计结余'}</span>
          <Statistic
            value={Math.abs(balance)}
            prefix="¥"
            duration={400}
            valueStyle={{
              color: balance < 0 ? 'var(--yuani-danger-text)' : 'var(--yuani-success-text)',
              fontSize: 25,
            }}
          />
        </div>
        <div style={row}>
          <Button
            variant="secondary"
            aria-label="减少一晚"
            disabled={nights === 1}
            onClick={() => {
              set(nights - 1)
              pick(2)
            }}
          >
            <Minus size={14} />
          </Button>
          <strong>{nights} 晚</strong>
          <Button
            variant="secondary"
            aria-label="增加一晚"
            disabled={nights === 7}
            onClick={() => {
              set(nights + 1)
              pick(2)
            }}
          >
            <Plus size={14} />
          </Button>
        </div>
      </div>
      <WaterfallChart
        aria-label="旅行预算变化"
        start={2000}
        data={data}
        unit=" 元"
        selected={index}
        onSelect={pick}
        negativeColor="#c46e54"
        positiveColor="#099785"
        totalColor="#5d61cc"
      />
      <div style={panel}>
        <strong>
          {data[index].label}　{picked > 0 && data[index].kind !== 'total' ? '+' : ''}
          {picked} 元
        </strong>
        <span style={quiet}>
          {
            [
              '本次起始预算',
              '往返车费',
              night + ' 元 × ' + nights + ' 晚',
              meal + ' 元 × ' + (nights + 1) + ' 天',
              '本次旅行补贴',
              '包含 150 元补贴',
            ][index]
          }
        </span>
      </div>
    </Card>
  )
}
