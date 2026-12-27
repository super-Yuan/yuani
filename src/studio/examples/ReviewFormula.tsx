import { useState } from 'react'
import { Button, Card, FormulaEditor } from '../../lib/Primitives.tsx'

const source = {
  columns: ['项目组', '完成量', '目标'],
  numericColumns: ['完成量', '目标'],
  rows: [
    ['甲组', '23', '25'],
    ['乙组', '36', '40'],
    ['丙组', '16', '0'],
    ['丁组', '28', '32'],
  ],
}
export default function ReviewFormula() {
  const [sheet, replace] = useState(source)
  const [values, save] = useState<string[]>([])
  const fixed = sheet.rows[2][2] !== '0'
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ marginInlineEnd: 'auto', fontSize: 16 }}>任务完成率</strong>
        <Button
          variant="secondary"
          onClick={() => {
            replace(
              fixed
                ? source
                : { ...source, rows: source.rows.map((row, i) => (i === 2 ? ['丙组', '16', '20'] : row)) },
            )
            save([])
          }}
        >
          {fixed ? '恢复原始数据' : '将丙组目标改为 20'}
        </Button>
      </div>
      <FormulaEditor
        data={sheet}
        defaultValue={'ROUND([完成量] / [目标] * 100, 1) & "%"'}
        resultField="完成率"
        previewSize={2}
        onApply={(items) => save(items)}
      />
      <span role="status" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
        {values.length
          ? values.map((item, i) => sheet.rows[i][0] + ' ' + item).join(' · ')
          : '共四组任务。先应用公式检查未预览的行，再修复数据并提交。'}
      </span>
    </Card>
  )
}
