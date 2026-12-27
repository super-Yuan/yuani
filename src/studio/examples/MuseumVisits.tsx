import { useMemo, useState } from 'react'
import { Landmark } from 'lucide-react'
import { Card, DataExplorer, Progress, Segmented } from '../../lib/Primitives.tsx'
import { parseDataset, type DataViewConfig } from '../../lib/tabular.ts'

// 每行对应一个月，各馆依次记录平日与周末入馆人次。
const museums = ['历史馆', '自然馆', '美术馆']
const months = [
  [[4560, 3280], [6120, 4340], [3420, 3070]],
  [[6080, 3740], [7630, 5280], [4340, 3850]],
  [[3290, 2680], [4620, 3280], [3970, 3490]],
  [[4410, 2870], [5180, 4190], [5370, 4130]],
  [[5290, 3540], [6170, 4700], [4910, 4970]],
  [[3960, 3160], [4920, 3960], [3980, 3140]],
  [[7180, 4260], [9220, 6110], [6040, 4130]],
  [[8070, 5280], [9720, 6530], [5980, 4320]],
  [[4210, 3450], [5070, 4640], [5300, 4790]],
  [[7230, 4830], [7350, 5230], [6840, 5820]],
  [[4350, 3030], [5260, 3680], [4790, 3540]],
  [[3660, 2790], [4410, 3360], [5320, 4180]],
]
const records = months.flatMap((month, i) =>
  month.map(([weekday, weekend], j) => ({
    月份: i + 1 + '月',
    场馆: museums[j],
    入馆人次: weekday + weekend,
    平日人次: weekday,
    周末人次: weekend,
  })),
)
const trend: DataViewConfig = {
  dimension: '月份',
  metric: '入馆人次',
  aggregate: 'sum',
  chart: 'line',
  order: 'source',
}
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

export default function MuseumVisits() {
  const [museum, choose] = useState('全馆')
  const [view, setView] = useState(trend)
  const { data, total, weekend } = useMemo(() => {
    const rows = records.filter((record) => museum === '全馆' || record.场馆 === museum)
    return {
      data: parseDataset(JSON.stringify(rows)),
      total: rows.reduce((sum, r) => sum + r.入馆人次, 0),
      weekend: rows.reduce((sum, r) => sum + r.周末人次, 0),
    }
  }, [museum])

  return (
    <div style={grid}>
      <Card style={grid}>
        <div style={row}>
          <Landmark size={19} color="var(--yuani-primary)" aria-hidden />
          <strong style={{ marginRight: 'auto' }}>场馆客流 · 2025 年</strong>
          <Segmented
            aria-label="查看场馆"
            options={['全馆', ...museums]}
            value={museum}
            onChange={choose}
            style={{ maxWidth: '100%', minWidth: 0 }}
          />
        </div>
        <div style={{ ...row, gap: 16 }}>
          <Progress
            variant="circle"
            value={(weekend / total) * 100}
            aria-label="全年周末客流占比"
            style={{ width: 66 }}
          />
          <div style={{ ...grid, gap: 4, flex: '1 1 132px' }} role="status">
            <strong>{museum}全年周末客流占比</strong>
            <span style={{ fontSize: 13, color: 'var(--yuani-muted)', fontVariantNumeric: 'tabular-nums' }}>
              周末 {weekend.toLocaleString('zh-CN')} 人次 · 全年 {total.toLocaleString('zh-CN')} 人次
            </span>
          </div>
        </div>
      </Card>
      <DataExplorer key={museum} data={data} view={view} onViewChange={setView} />
    </div>
  )
}
