import { useState } from 'react'
import { House, MoveHorizontal } from 'lucide-react'
import { Card, TreemapChart, Segmented, Button } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const quiet = { fontSize: 13, color: 'var(--yuani-muted)' }

const rooms = [
  {
    label: '起居室',
    color: '#2276c8',
    areas: [
      ['客厅', 16, 11],
      ['餐区', 8, 7],
      ['阅读角', 6, 4],
    ],
  },
  {
    label: '休息区',
    color: '#158f77',
    areas: [
      ['主卧', 13, 11],
      ['客卧', 9, 8],
    ],
  },
  {
    label: '工作室',
    color: '#9660db',
    areas: [
      ['画架', 5, 9],
      ['操作台', 3, 10],
    ],
  },
  {
    label: '厨卫',
    color: '#d27d26',
    areas: [
      ['厨房', 7, 7],
      ['浴室', 5, 5],
    ],
  },
] as const

function Cottage({ studio }: { studio: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 128 86" width={122} style={{ maxWidth: '58%' }}>
      <style>{`@media(prefers-reduced-motion:no-preference){.cabin-window{transition:transform .5s var(--yuani-ease-out),fill .4s}.cabin-sun{transition:transform .6s var(--yuani-ease-out)}}`}</style>
      <circle
        className="cabin-sun"
        cx="106"
        cy="20"
        r="13"
        fill="#ffca6a"
        style={{ transform: studio ? 'translate(-77px,8px)' : 'none' }}
      />
      <ellipse cx="63" cy="76" rx="61" ry="6" fill="#c8ddd8" />
      <path d="M18 74V38L47 18L74 38V74Z" fill="#f9bb78" />
      <path d="M74 74V40L47 18H81L109 40V74Z" fill="#fefbf0" />
      <path d="M22 31V12H31V25Z" fill="#c55b3c" />
      <path d="M10 39L46 12H84L116 41H72L46 20L18 42Z" fill="#344b62" />
      <path d="M46 12L81 41H116L84 12Z" fill="#608298" />
      <path d="M31 74V47H49V74M54 47H66V60H54Z" fill="#45627b" />
      <g
        className="cabin-window"
        style={{ transformOrigin: '100px 48px', transform: studio ? 'scaleX(1.6)' : 'none' }}
        fill={studio ? '#339695' : '#73adc4'}
      >
        <rect x="84" y="48" height="19" width="16" rx="2" />
        <path d="M92 48V67M84 57H100" stroke="#fdfcf4" />
      </g>
      <path d="M4 74Q12 13 20 74ZM100 74Q116 43 126 74Z" fill="#468575" />
      <ellipse cx="106" cy="69" rx="9" ry="6" fill="#8aba75" />
      <circle cx="45" cy="61" r="1.6" fill="#fff8c4" />
    </svg>
  )
}

export default function CabinTreemap() {
  const [plan, choose] = useState('会客型')
  const [summary, toggle] = useState(false)
  const [selected, pick] = useState<number | null>(null)
  const studio = plan === '创作型'
  const data = rooms.map((r) => ({
    ...r,
    children: r.areas.map(([label, lounge, work]) => ({ label, value: studio ? work : lounge })),
  }))
  const flat = data.flatMap((r) => [
    { label: r.label, value: r.children.reduce((s, n) => s + n.value, 0) },
    ...r.children,
  ])
  const current = selected === null ? null : flat[selected]
  return (
    <Card style={stack}>
      <div style={row}>
        <House size={18} color="#167663" />
        <strong style={{ marginRight: 'auto' }}>湖畔小屋</strong>
        <Segmented value={plan} onChange={choose} options={['会客型', '创作型']} aria-label="改造方案" />
      </div>
      <div
        style={{ ...row, background: '#edf6f4', borderRadius: 13, padding: '12px 15px', color: '#1b534b' }}
      >
        <Cottage studio={studio} />
        <div style={{ display: 'grid', gap: 5, flex: '1 1 130px' }}>
          <strong>{current ? current.label + ' · ' + current.value + ' m²' : '室内面积 · 72 m²'}</strong>
          <span style={{ fontSize: 13 }}>
            {current
              ? '占全屋 ' + ((current.value / 72) * 100).toFixed(1) + '%'
              : studio
                ? '为创作区腾出更多空间'
                : '优先布置起居室与餐区'}
          </span>
        </div>
      </div>
      <TreemapChart
        data={data}
        maxDepth={summary ? 1 : 2}
        gap={4}
        legend={false}
        radius={9}
        height={282}
        selected={selected}
        onSelect={pick}
        onDrill={pick}
        unit=" m²"
        aria-label="房间面积分配"
      />
      <div style={row}>
        <span style={{ ...quiet, flex: '1 1 150px' }}>点按房间标题展开，选中小格核对用地比例。</span>
        <Button
          variant="secondary"
          aria-pressed={summary}
          onClick={() => {
            toggle(!summary)
            pick(null)
          }}
        >
          <MoveHorizontal size={15} />
          {summary ? '展开明细' : '仅看分区'}
        </Button>
      </div>
    </Card>
  )
}
