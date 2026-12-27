import { useState } from 'react'
import { Landmark, MapPin, Check } from 'lucide-react'
import { Layout, Button, Badge, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const floors = [
  ['一层', '植物标本', '温室入口向左，沿橄榄绿展墙前进。', '#58ac83', '#e4f4dc'],
  ['二层', '海洋图鉴', '乘扶梯上楼，穿过蓝色水母长廊。', '#5292da', '#e3efff'],
  ['三层', '天文观测', '前往顶楼，在圆顶厅寻找星座。', '#8773c6', '#f0eaff'],
]
export default function GuideLayout() {
  const [index, choose] = useState(0),
    [route, plan] = useState<number[]>([])
  const [floor, title, hint, accent, bg] = floors[index]
  const added = route.includes(index)
  return (
    <Layout
      sidebarWidth={88}
      sidebarLabel="展馆楼层"
      header={
        <div style={row}>
          <Landmark size={19} aria-hidden color="var(--yuani-primary)" />
          <strong style={{ marginRight: 'auto' }}>自然博物馆</strong>
          <Badge tone="primary" role="status">
            已选 {route.length} 层
          </Badge>
        </div>
      }
      sidebar={
        <div style={stack}>
          {floors.map(([name], i) => (
            <Button
              key={name}
              aria-pressed={i === index}
              variant={index === i ? 'primary' : 'secondary'}
              style={{ paddingInline: 4 }}
              onClick={() => choose(i)}
            >
              {name}
            </Button>
          ))}
        </div>
      }
      footer={
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <Typography variant="caption" tone="muted">
            {route.length ? route.map((i) => floors[i][0]).join(' → ') : '选择想看的展厅'}
          </Typography>
          <Button disabled={!route.length} variant="secondary" onClick={() => plan([])}>
            清空路线
          </Button>
        </div>
      }
    >
      <style>{`@media(prefers-reduced-motion:no-preference){.floor-layout-map path{transition:fill .3s ease}.floor-layout-marker{animation:floor-layout-drop .42s cubic-bezier(.22,1.42,.42,1)}@keyframes floor-layout-drop{from{opacity:0;translate:0 -14px}}}`}</style>
      <div style={{ ...stack, gap: 12 }}>
        <svg
          role="img"
          aria-label={floor + '的' + title + '展厅示意图'}
          width="100%"
          viewBox="0 0 264 118"
          className="floor-layout-map"
        >
          <rect width="264" height="118" rx="12" fill={bg} />
          <g fill="#fff">
            <path d="M10 10H92V72H67V108H10Z" fill={index === 0 ? accent : '#fff'} />
            <path d="M104 10H166V108H78V84H104Z" fill={index === 1 ? accent : '#fff'} />
            <path d="M178 10H254V108H178Z" fill={index === 2 ? accent : '#fff'} />
          </g>
          <g transform={'translate(' + [28, 115, 196][index] + ' 32)'}>
            <g key={floor} className="floor-layout-marker">
              <MapPin size={40} fill="#15324c" stroke="white" strokeWidth={1.6} aria-hidden />
            </g>
          </g>
        </svg>
        <Typography variant="subtitle">{title}</Typography>
        <Typography variant="caption" tone="muted">
          {hint}
        </Typography>
        <Button
          style={{ justifySelf: 'start', paddingInline: 8 }}
          variant={added ? 'secondary' : 'primary'}
          onClick={() => plan(added ? route.filter((i) => i !== index) : [...route, index])}
        >
          {added && <Check size={14} aria-hidden />}
          {added ? '移出路线' : '加入路线'}
        </Button>
      </div>
    </Layout>
  )
}
