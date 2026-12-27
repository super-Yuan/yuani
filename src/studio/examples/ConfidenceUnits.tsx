import { useState } from 'react'
import { Card, Confidence, Button } from '../../lib/Primitives.tsx'
const items = [
  { title: '合同日期', id: 'c0', source: '条款提取', score: '0' },
  { title: '附件权限', id: 'c1', source: '权限助手', score: '1' },
  { title: '送达地址', id: 'c2', source: '地址校验', score: '86%' },
  { title: '发票抬头', id: 'c3', source: '票据提取', score: '125' },
  { title: '逾期条款', id: 'c4', source: '复核助手', score: '' },
]
export default function ConfidenceUnits() {
  const [ratio, toggle] = useState(true)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <Button variant="secondary" onClick={() => toggle(!ratio)}>
        {ratio ? '切换为百分制' : '切换为比例制'}
      </Button>
      <span>输入样本　0 / 1 / 86% / 超出范围 / 空值</span>
      <Confidence items={items} scale={ratio ? 'ratio' : 'percent'} />
    </Card>
  )
}
