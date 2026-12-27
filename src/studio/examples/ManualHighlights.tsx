import { useState } from 'react'
import { Card, Typography, Button } from '../../lib/Primitives.tsx'
const frame = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 20,
  padding: 22,
  width: '100%',
  maxWidth: 472,
  margin: 'auto',
}
const foot = {
  background: 'var(--yuani-canvas)',
  padding: 14,
  borderRadius: 12,
  fontSize: 13,
  lineHeight: 1.8,
}
export default function ManualHighlights() {
  const [exact, change] = useState(false)
  return (
    <Card style={frame}>
      <strong>常用快捷键 · 查找</strong>
      <div style={foot}>输入 Ctrl+F、[保存] 或括号进行查找，特殊符号会按原文匹配。</div>
      <Typography
        mode="highlight"
        text={
          'Windows 用户请按 Ctrl+F 查找。\n旧版手册中 ctrl+f 与 Ctrl+F 指向同一操作。\n完成修改后点 [保存] (Ctrl+S)。'
        }
        defaultQuery="Ctrl+F"
        caseSensitive={exact}
      />
      <Button variant="secondary" aria-pressed={exact} onClick={() => change(!exact)}>
        {exact ? '已区分大小写' : '区分大小写'}
      </Button>
    </Card>
  )
}
