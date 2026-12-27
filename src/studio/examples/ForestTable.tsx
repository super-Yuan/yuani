import { useState, type Key } from 'react'
import { Trees, ChevronsUpDown, ChevronsDownUp } from 'lucide-react'
import { Card, Table, Button, Progress, Badge } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

type Plot = { name: string; count: number; children?: Plot[] }
const plots: Plot[] = [
  {
    name: '高山带',
    count: 186,
    children: [
      {
        name: '云杉林',
        count: 114,
        children: [
          { name: '北坡', count: 67 },
          { name: '南坡', count: 47 },
        ],
      },
      { name: '冷杉林', count: 72 },
    ],
  },
  {
    name: '河谷带',
    count: 134,
    children: [
      { name: '白桦林', count: 89 },
      { name: '青杨林', count: 45 },
    ],
  },
]
const total = plots.reduce((n, plot) => n + plot.count, 0)
const branches = ['高山带', '云杉林', '河谷带']

function Canopy() {
  return (
    <svg aria-hidden viewBox="0 0 400 92" width="100%" style={{ display: 'block', borderRadius: 10 }}>
      <path fill="#f9e4bf" d="M0 0h400v92H0z" />
      <circle cx="291" cy="34" r="25" fill="#fff8e4" />
      <g fill="none" stroke="#fdf9ef" strokeLinecap="round" strokeWidth="3">
        <path d="M26 14h33m-12 6h54m95 7h43m-24 5h49m77-18h32" />
      </g>
      <path fill="#91b498" d="M0 47L56 24L86 41L146 6L193 33L220 21L291 53L334 25L400 49V92H0Z" />
      <path fill="#f6f6dd" d="M113 25L146 6L177 24L154 17L141 21L136 17Z" />
      <path fill="#538c7d" d="M0 21L64 55L113 39L196 66L244 45L305 55L400 11V92H0Z" />
      <path fill="#316962" d="M0 52Q70 33 173 63T400 45V92H0Z" />
      <path fill="#9bc7b2" d="M198 66Q240 66 226 71T264 92H125Q235 77 216 71T198 66Z" />
      <g fill="#173f3c">
        {Array.from({ length: 37 }, (_, i) => {
          const x = i < 20 ? i * 10 : 240 + (i - 20) * 10
          return (
            <path
              key={i}
              transform={
                'translate(' +
                x +
                ' 92) scale(' +
                (0.2 + (Math.abs(x - 202) / 200) * (0.6 + ((i * 13) % 9) / 10)) +
                ')'
              }
              d="M-13 0L-6 -15H-10L-4 -26H-7L0 -42L7 -26H4L10 -15H6L13 0Z"
            />
          )
        })}
      </g>
      <path
        fill="none"
        stroke="#39635d"
        strokeWidth="1.4"
        d="M261 17q4 0 7 5q2 -5 8 -6m6 10q3 0 5 3q2 -4 6 -4"
      />
    </svg>
  )
}

export default function ForestTable() {
  const [open, setOpen] = useState<Key[]>(['高山带'])
  return (
    <Card style={stack}>
      <div style={row}>
        <Trees size={20} color="var(--yuani-success-text)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>森林样地</strong>
        <Badge tone="success">共 {total} 株</Badge>
      </div>
      <Canopy />
      <Table
        mode="tree"
        aria-label="森林样地调查"
        rows={plots}
        rowKey={(r) => r.name}
        density="compact"
        expandedKeys={open}
        onExpandedChange={setOpen}
        columns={[
          { key: 'name', title: '区域', render: (r) => r.name },
          {
            key: 'count',
            title: '株数',
            align: 'right',
            sort: (a, b) => a.count - b.count,
            render: (r) => r.count,
          },
          {
            key: 'share',
            title: '占总体',
            width: '29%',
            render: (r) => (
              <Progress
                value={r.count}
                max={total}
                tone="success"
                aria-label={r.name + '占比'}
                showLabel={false}
              />
            ),
          },
        ]}
      />
      <div style={{ ...row, gap: 8 }}>
        <Button
          style={{ flexGrow: 1 }}
          variant="secondary"
          disabled={open.length === branches.length}
          onClick={() => setOpen(branches)}
        >
          <ChevronsUpDown size={15} aria-hidden />
          全部展开
        </Button>
        <Button
          style={{ flexGrow: 1 }}
          variant="secondary"
          disabled={!open.length}
          onClick={() => setOpen([])}
        >
          <ChevronsDownUp size={15} aria-hidden />
          全部收起
        </Button>
      </div>
      <div style={muted}>点株数可在每一层内排序，子样地跟随所属林区。</div>
    </Card>
  )
}
