import { useState } from 'react'
import { Card, Select } from '../../lib/Primitives.tsx'

export default function RecordLookup() {
  const [customer, setCustomer] = useState('C103')
  const options = ['远山设计', '知新科技', '云帆数字', '青田文创', '麦田空间', '和风影像'].map(
    (label, i) => ({
      value: 'C' + (101 + i),
      label,
      disabled: i === 3,
      fields: {
        city: ['北京', '广州', '上海', '杭州', '苏州', '成都'][i],
        tier: i % 2 ? '标准' : '重点',
      },
    }),
  )
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <strong>关联客户</strong>
      <Select
        mode="table"
        aria-label="选择客户"
        options={options}
        columns={[
          { key: 'city', title: '城市' },
          { key: 'tier', title: '等级' },
        ]}
        value={customer}
        onChange={setCustomer}
      />
      <span>客户编号 · {customer}</span>
    </Card>
  )
}
