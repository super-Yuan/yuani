import { useState } from 'react'
import { ErrorLabels } from '../../lib/Primitives.tsx'
export default function LabelCustom() {
  const [tags, set] = useState('')
  return (
    <ErrorLabels
      recordId="P9"
      question="能否开具普通发票？"
      answer="请先注册账号。"
      options={['答非所问', '先决条件错误', '未说明入口']}
      value={tags}
      onLabel={(v) => {
        if (v.split('、').length > 2) return '每次最多提交两个重点问题。'
        set(v)
      }}
    />
  )
}
