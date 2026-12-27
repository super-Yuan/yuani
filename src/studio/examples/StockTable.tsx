import { Warehouse } from 'lucide-react'
import { Badge, Card, Table } from '../../lib/Primitives.tsx'

const items = [
  '燕麦奶',
  '耶加雪菲',
  '榛果糖浆',
  '冷萃滤袋',
  '手冲滤纸',
  '伯爵红茶',
  '抹茶粉',
  '厚椰乳',
  '杏仁奶',
  '可可粉',
  '焦糖酱',
  '锡兰茶',
  '香草糖浆',
  '桂花蜜',
  '冷萃瓶',
]
const stores = ['虹桥仓', '北外滩仓', '滨江仓', '西湖仓', '高新仓', '江北仓']
const rows = items.map((name, i) => {
  const stock = stores.map((_, j) => (i * 19 + j * 11 + 17) % 72)
  return { name, stock, total: stock.reduce((sum, n) => sum + n, 0) }
})

export default function StockTable() {
  return (
    <Card style={{ display: 'grid', gap: 14, minWidth: 0 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Warehouse size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>仓库盘点</strong>
        <Badge tone="warning">低于 12 箱</Badge>
      </div>
      <Table
        aria-label="各仓库存，单位箱"
        density="compact"
        maxHeight={252}
        style={{ minWidth: 820, whiteSpace: 'nowrap' }}
        rows={rows}
        rowKey={(row) => row.name}
        columns={[
          {
            key: 'item',
            title: '货品',
            width: 96,
            fixed: 'left',
            render: (row) => <strong>{row.name}</strong>,
          },
          ...stores.map((name, i) => ({
            key: name,
            title: name,
            align: 'right' as const,
            render: (row: (typeof rows)[number]) =>
              row.stock[i] < 12 ? <Badge tone="warning">{row.stock[i]}</Badge> : row.stock[i],
            sort: (a: (typeof rows)[number], b: (typeof rows)[number]) => a.stock[i] - b.stock[i],
          })),
          {
            key: 'total',
            title: '总计',
            fixed: 'right',
            width: 78,
            align: 'right',
            render: (row) => <strong>{row.total}</strong>,
            sort: (a, b) => a.total - b.total,
          },
        ]}
      />
      <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>
        左右滚动核对六个仓库的库存。点击仓名按箱数排序。
      </span>
    </Card>
  )
}
