import { useState } from 'react'
import { Button, Badge, Card, FormulaEditor } from '../../lib/Primitives.tsx'

const stock = {
  columns: ['物料', '库存', '安全库存'],
  numericColumns: ['库存', '安全库存'],
  rows: [
    ['镜头纸', '4', '10'],
    ['遮光布', '8', '6'],
    ['色卡', '2', '5'],
  ],
}
export default function StockFormula() {
  const [data, change] = useState(stock)
  const [orders, save] = useState<string[]>([])
  const changed = data.rows[0][1] !== '4'
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ marginInlineEnd: 'auto', fontSize: 16 }}>摄影棚耗材</strong>
        <Button
          variant="secondary"
          onClick={() => {
            save([])
            change(changed ? stock : { ...stock, rows: [['镜头纸', '12', '10'], ...stock.rows.slice(1)] })
          }}
        >
          {changed ? '撤销入库' : '镜头纸入库 8 件'}
        </Button>
      </div>
      <FormulaEditor
        data={data}
        resultField="备货建议"
        defaultValue={
          'IF([库存] < [安全库存], CONCAT([物料], " 补 ", [安全库存] - [库存], " 件"), "库存充足")'
        }
        onApply={(values) => save(values)}
      />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="status">
        {orders.length ? (
          orders.map((value, i) => (
            <Badge key={i} tone={value === '库存充足' ? 'success' : 'warning'}>
              {value}
            </Badge>
          ))
        ) : (
          <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>应用公式后在这里生成备货标签。</span>
        )}
      </div>
    </Card>
  )
}
