import { useState } from 'react'
import { Card, Checkbox, DataExporter } from '../../lib/Primitives.tsx'
const data = {
  columns: ['姓名', '出勤天数', '加班工时'],
  rows: [
    ['罗晴', '22', '4'],
    ['郑东', '21', '0'],
    ['胡悦', '20', '2'],
  ],
  numericColumns: ['出勤天数', '加班工时'],
}
export default function ExportAttendance() {
  const [ids, choose] = useState([0, 2])
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <strong>月度考勤</strong>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        {data.rows.map((row, i) => (
          <label key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Checkbox
              checked={ids.includes(i)}
              onChange={(e) =>
                choose(e.currentTarget.checked ? [...ids, i] : ids.filter((id) => id !== i))
              }
            />
            {row[0]}
          </label>
        ))}
      </div>
      <DataExporter data={data} selected={ids} defaultRange="selected" filename="成员考勤" />
    </Card>
  )
}
