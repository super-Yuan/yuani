import { useState } from 'react'
import { SpellCheck, Undo2, Check } from 'lucide-react'
import { Card, Typography, Button, Badge } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const edits = [
  ['请在', '展览截至', '展览截止', '前到场。'],
  ['入场前请', '出示您地', '出示您的', '预约码。'],
  ['请沿', '指示标致', '指示标志', '参观。'],
]
export default function ProofType() {
  const [fixed, update] = useState<number[]>([])
  const index = edits.findIndex((_, i) => !fixed.includes(i))
  return (
    <Card style={stack}>
      <div style={row}>
        <SpellCheck aria-hidden color="var(--yuani-primary)" size={20} />
        <strong style={{ marginRight: 'auto' }}>校对工作台</strong>
        <Badge tone={index < 0 ? 'success' : 'warning'}>
          {index < 0 ? '已校对' : '待修改 ' + (3 - fixed.length) + ' 处'}
        </Badge>
      </div>
      <div style={{ ...stack, padding: 16, borderRadius: 12, background: 'var(--yuani-canvas)', gap: 8 }}>
        <Typography variant="subtitle">美术馆参观须知</Typography>
        {edits.map(([before, original, replacement, after], i) => (
          <Typography key={i}>
            {before}
            <Typography
              as="span"
              tone={fixed.includes(i) ? 'success' : 'danger'}
              strong
              style={{
                textDecoration: fixed.includes(i) ? 'none' : 'underline wavy',
                textUnderlineOffset: 4,
              }}
            >
              {fixed.includes(i) ? replacement : original}
            </Typography>
            {after}
          </Typography>
        ))}
      </div>
      <Typography role="status" tone={index < 0 ? 'success' : 'muted'}>
        {index < 0
          ? '三处问题已修正，文稿可以发布。'
          : '建议将「' + edits[index][1] + '」改为「' + edits[index][2] + '」。'}
      </Typography>
      <div style={row}>
        <Button
          variant="secondary"
          disabled={!fixed.length}
          onClick={() => update(index < 0 ? [] : fixed.slice(0, -1))}
        >
          <Undo2 size={15} aria-hidden />
          {index < 0 ? '重新校对' : '撤销'}
        </Button>
        <Button disabled={index < 0} style={{ flex: '1 0 auto' }} onClick={() => update([...fixed, index])}>
          <Check size={16} aria-hidden />
          采纳建议
        </Button>
      </div>
    </Card>
  )
}
