import { useState } from 'react'
import { MapPinned } from 'lucide-react'
import { Card, Icon, Button, Typography, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const sites = [
  ['市集', 144, 88],
  ['灯塔', 269, 74],
  ['栈桥', 200, 140],
] as const
export default function MapGroup() {
  const [zoom, scale] = useState(1),
    [site, select] = useState('市集')
  const [, x, y] = sites.find((s) => s[0] === site)!
  return (
    <Card style={stack}>
      <div style={row}>
        <MapPinned aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>港湾地图</strong>
        <Typography tone="muted" role="status">
          {site} · {zoom * 100}%
        </Typography>
      </div>
      <style>{`@media(prefers-reduced-motion:no-preference){.harbor-island{transition:transform .42s var(--yuani-ease-out)}}`}</style>
      <div style={{ position: 'relative', borderRadius: 12, background: '#c5eaf3', overflow: 'hidden' }}>
        <svg
          width="100%"
          height="218"
          role="img"
          aria-label={site + '附近地图'}
          viewBox="0 0 360 200"
          style={{ display: 'block' }}
          preserveAspectRatio="xMidYMid slice"
        >
          <g
            className="harbor-island"
            style={{
              transform: 'translate(146px,100px) scale(' + zoom + ') translate(' + -x + 'px,' + -y + 'px)',
            }}
          >
            <path d="M-92 -75H385L267 59L303 94L194 105L175 159L80 162L25 236H-120Z" fill="#fff1cf" />
            <path d="M-60 11L59 21L112 80 69 131-20 106ZM190 47L224 -30 308 -23 260 55Z" fill="#9ed6ac" />
            <g stroke="#fff" fill="none" strokeWidth="6">
              <path d="M-92 72L280 89M66 -45L146 151L209 154M0 197L214 14L308 27M47 4L180 55L273 25M180 -30L202 106" />
            </g>
            <path
              fill="none"
              stroke="#f29861"
              strokeWidth="3"
              strokeDasharray="6 4"
              d="M200 140L141 141L144 88L195 53L269 74"
            />
            {sites.map(([label, cx, cy]) => (
              <g key={label} transform={'translate(' + cx + ' ' + cy + ') scale(' + 1 / zoom + ')'}>
                <circle r="10" fill={site === label ? '#285dea' : '#527b85'} stroke="white" strokeWidth={3} />
                <text x="0" y="-18" fontSize="12" fill="#19304b" fontWeight="650" textAnchor="middle">
                  {label}
                </text>
              </g>
            ))}
          </g>
        </svg>
        <Button
          mode="group"
          aria-label="缩放地图"
          direction="vertical"
          style={{ position: 'absolute', right: 14, top: 48 }}
        >
          <Button
            variant="secondary"
            disabled={zoom >= 2.5}
            aria-label="放大地图"
            onClick={() => scale(zoom + 0.5)}
          >
            <Icon name="plus" size={16} />
          </Button>
          <Button variant="secondary" disabled={zoom === 1} aria-label="还原缩放" onClick={() => scale(1)}>
            <Icon name="refresh-cw" size={16} />
          </Button>
          <Button
            variant="secondary"
            disabled={zoom <= 1}
            aria-label="缩小地图"
            onClick={() => scale(zoom - 0.5)}
          >
            <Icon name="minus" size={16} />
          </Button>
        </Button>
      </div>
      <Segmented
        block
        options={sites.map((s) => s[0])}
        aria-label="定位地点"
        value={site}
        onChange={select}
      />
      <Typography variant="caption" tone="muted">
        选择地点后放大局部，使用上下键在缩放按钮间移动。
      </Typography>
    </Card>
  )
}
