import { useState } from 'react'
import { Button, Card, CronEditor } from '../../lib/Primitives.tsx'

export default function ReportCron() {
  const [saved, save] = useState('30 8 * * 1-5')
  const [draft, edit] = useState(saved)
  return (
    <Card style={{ minWidth: 0 }}>
      <form
        style={{ display: 'grid', gap: 12 }}
        onSubmit={(e) => {
          e.preventDefault()
          save(draft)
        }}
      >
        <strong>团队简报发送计划</strong>
        <CronEditor name="report" value={draft} onChange={edit} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span role="status" style={{ fontSize: 13, marginRight: 'auto' }}>
            {saved === draft ? '已保存' : '尚未保存'}
          </span>
          <Button variant="secondary" disabled={saved === draft} onClick={() => edit(saved)}>
            还原
          </Button>
          <Button type="submit" disabled={saved === draft}>
            保存计划
          </Button>
        </div>
      </form>
    </Card>
  )
}
