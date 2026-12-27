import { useId, useState } from 'react'
import { Badge, Card, DatePicker, type DateRange } from '../../lib/Primitives.tsx'

const works = [
  ['1998', '雨巷', '水彩'],
  ['2002', '海岸线', '摄影'],
  ['2005', '蓝调时刻', '油画'],
  ['2011', '候鸟归来', '木刻'],
  ['2016', '旧城新雨', '摄影'],
  ['2023', '河畔的灯', '油画'],
]
export default function MuseumYears() {
  const id = useId()
  const [range, setRange] = useState<DateRange | null>(['2000', '2015'])
  const visible = works.filter(([year]) => !range || (year >= range[0] && year <= range[1]))
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <strong style={{ fontSize: 16 }}>城市美术馆 · 馆藏选件</strong>
      <div className="yuani-field">
        <label htmlFor={id}>创作年份</label>
        <DatePicker
          type="yearrange"
          id={id}
          value={range}
          onChange={setRange}
          min="1995"
          max="2025"
          placeholder="全部年份"
          shortcuts={[
            { label: '2000 年代', value: ['2000', '2009'] },
            { label: '2010 年代', value: ['2010', '2019'] },
          ]}
        />
      </div>
      <span role="status" style={{ color: 'var(--yuani-muted)' }}>
        {visible.length ? '共 ' + visible.length + ' 件馆藏' : '本时段没有作品，请扩大年份范围'}
      </span>
      {visible.map(([year, title, medium]) => (
        <div
          key={title}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            borderTop: '1px solid var(--yuani-border)',
            paddingTop: 12,
          }}
        >
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>{year}</span>
          <strong style={{ marginInlineEnd: 'auto' }}>{title}</strong>
          <Badge>{medium}</Badge>
        </div>
      ))}
    </Card>
  )
}
