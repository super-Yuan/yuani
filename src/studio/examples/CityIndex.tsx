import { useState } from 'react'
import { ArrowRightLeft } from 'lucide-react'
import { Card, List, Button, Segmented } from '../../lib/Primitives.tsx'
const stack = {
  display: 'grid',
  gap: 16,
  gridTemplateColumns: 'minmax(0,1fr)',
  maxWidth: 450,
  width: '100%',
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 10,
} as const

const cities = [
  ['华北', '北京', 'BJ'],
  ['华北', '天津', 'TJ'],
  ['华东', '上海', 'SH'],
  ['华东', '杭州', 'HZ'],
  ['华东', '宁波', 'NB'],
  ['华中', '武汉', 'WH'],
  ['华中', '长沙', 'CS'],
  ['华南', '广州', 'GZ'],
  ['华南', '深圳', 'SZ'],
  ['西南', '成都', 'CD'],
  ['西南', '昆明', 'KM'],
  ['西北', '西安', 'XA'],
].map(([region, name, code]) => ({ region, name, code }))
export default function CityIndex() {
  const [start, depart] = useState('北京')
  const [end, arrive] = useState('上海')
  const [side, switchSide] = useState('出发')
  const origin = side === '出发'
  return (
    <Card style={stack}>
      <strong>城市速查 · 选择行程</strong>
      <div role="status" style={{ ...row, justifyContent: 'space-evenly' }}>
        <b
          style={{
            fontSize: 18,
            color: origin ? 'var(--yuani-primary)' : 'inherit',
          }}
        >
          {start}
        </b>
        <Button
          aria-label="交换城市"
          variant="secondary"
          onClick={() => {
            depart(end)
            arrive(start)
          }}
        >
          <ArrowRightLeft aria-hidden size={16} />
        </Button>
        <b
          style={{
            fontSize: 18,
            color: origin ? 'inherit' : 'var(--yuani-primary)',
          }}
        >
          {end}
        </b>
      </div>
      <Segmented
        block
        value={side}
        onChange={switchSide}
        options={['出发', '到达'].map((value) => ({
          label: value + '城市',
          value,
        }))}
      />
      <List
        mode="indexed"
        height={272}
        items={cities}
        aria-label={side + '城市列表'}
        groupBy={(item) => item.region}
        rowKey={(item) => item.name}
        selectedKey={origin ? start : end}
        isItemDisabled={(item) => item.name === (origin ? end : start)}
        onItemSelect={(item) => (origin ? depart(item.name) : arrive(item.name))}
        renderItem={(item) => (
          <span style={row}>
            <span style={{ marginInlineEnd: 'auto' }}>{item.name}</span>
            <small style={{ color: 'var(--yuani-muted)' }}>
              {item.name === (origin ? end : start) ? (origin ? '到达地' : '出发地') : item.code}
            </small>
          </span>
        )}
      />
    </Card>
  )
}
