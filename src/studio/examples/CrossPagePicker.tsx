import { useState } from 'react'
import { Card, Select } from '../../lib/Primitives.tsx'

export default function CrossPagePicker() {
  const [values, setValues] = useState(['u1', 'u7'])
  const options = [
    '林川',
    '陆云',
    '陈橙',
    '陈欢',
    '高远',
    '方琦',
    '沈念',
    '杨海',
    '赵凡',
    '周宁',
    '石蕊',
    '于晨',
  ].map((label, i) => ({
    label,
    value: 'u' + i,
    fields: { team: ['设计', '研发', '产品'][i % 3] },
  }))
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <strong>项目协作成员 · {values.length} 人</strong>
      <Select
        mode="dialog"
        aria-label="分配成员"
        options={options}
        multiple
        pageSize={4}
        columns={[{ key: 'team', title: '部门' }]}
        value={values}
        onChange={setValues}
      />
      <span>
        {options
          .filter((o) => values.includes(o.value))
          .map((o) => o.label)
          .join('、') || '尚未分配成员'}
      </span>
    </Card>
  )
}
