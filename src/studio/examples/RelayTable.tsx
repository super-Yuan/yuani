import { useState } from 'react'
import { Timer, RotateCcw, LockKeyhole } from 'lucide-react'
import { Card, Table, Button, Switch, Statistic } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const team = [
  { id: 1, name: '宋琪', seconds: 12.4 },
  { id: 2, name: '林溪', seconds: 11.9 },
  { id: 3, name: '何青', seconds: 12.2 },
  { id: 4, name: '杨柳', seconds: 12.6 },
]
export default function RelayTable() {
  const [runners, setRunners] = useState(team)
  const [locked, lock] = useState(false)
  const [version, reset] = useState(0)
  const total = runners.reduce((n, r) => n + r.seconds, 0)

  return (
    <Card style={stack}>
      <div style={row}>
        <Timer size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>接力名单</strong>
        <label style={{ ...row, fontSize: 13 }}>
          锁定名单
          <Switch checked={locked} onChange={(e) => lock(e.currentTarget.checked)} />
        </label>
      </div>
      <div
        style={{
          ...row,
          justifyContent: 'space-between',
          padding: 16,
          background: 'var(--yuani-primary-soft)',
          borderRadius: 12,
        }}
      >
        <Statistic
          title="4 × 100 米 · 预计用时"
          value={total}
          precision={1}
          suffix="秒"
          valueStyle={{ color: 'var(--yuani-primary)' }}
        />
        <svg aria-hidden width="96" height="56" viewBox="0 0 96 56">
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={2 + i * 5}
              y={2 + i * 5}
              rx={26 - i * 5}
              width={92 - i * 10}
              height={52 - i * 10}
              fill="none"
              stroke={'var(--yuani-chart-' + (i + 1) + ')'}
              strokeWidth="3.5"
            />
          ))}
          <path d="M63 0V21" stroke="var(--yuani-surface)" strokeWidth={3} />
        </svg>
      </div>
      <Table
        mode="editable"
        key={version}
        aria-label="接力名单"
        rows={runners}
        rowKey={(r) => r.id}
        rowLabel={(r) => '第 ' + r.id + ' 棒'}
        density="compact"
        disabled={locked}
        onChange={setRunners}
        columns={[
          {
            key: 'id',
            title: '棒次',
            render: (r) => (
              <span style={{ ...row, gap: 7 }}>
                <span
                  style={{
                    width: 4,
                    height: 16,
                    borderRadius: 2,
                    background: 'var(--yuani-chart-' + r.id + ')',
                  }}
                />
                {r.id}
              </span>
            ),
          },
          {
            key: 'name',
            title: '队员',
            editable: true,
            validate: (text, r) => {
              if (!text.trim() || text.length > 8 || text !== text.trim())
                return '请输入 1 至 8 字姓名，首尾不留空格'
              if (runners.some((other) => other.id !== r.id && other.name === text))
                return '该队员已在其他棒次'
            },
          },
          {
            key: 'seconds',
            title: '用时（秒）',
            align: 'right',
            editable: true,
            render: (r) => r.seconds.toFixed(1),
            validate: (text) =>
              +text >= 8 && +text <= 60 && Number.isInteger(+text * 10) ? '' : '8 至 60 秒，最多一位小数',
          },
        ]}
      />
      <div style={row}>
        <span style={{ ...row, ...muted, gap: 5, flex: '1 1 138px' }} role="status">
          {locked ? (
            <>
              <LockKeyhole size={15} aria-hidden />
              名单已锁定
            </>
          ) : (
            '队员姓名不能重复'
          )}
        </span>
        <Button
          variant="secondary"
          disabled={locked}
          onClick={() => {
            setRunners(team)
            reset(version + 1)
          }}
        >
          <RotateCcw size={15} aria-hidden />
          还原名单
        </Button>
      </div>
    </Card>
  )
}
