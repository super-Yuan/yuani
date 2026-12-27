import { useState } from 'react'
import { Send, Files } from 'lucide-react'
import { Card, Button, Watermark, Avatar, Segmented, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const team = ['沈澄', '江亦', '叶宁']
export default function TeamWatermark() {
  const [name, select] = useState(team[0]),
    [revision, revise] = useState(1),
    [layout, choose] = useState('标准')
  const version = 'V' + String(revision).padStart(2, '0')
  const gap = layout === '紧凑' ? 16 : layout === '标准' ? 38 : 68
  return (
    <Card style={stack}>
      <div style={row}>
        <Send aria-hidden size={17} color="var(--yuani-primary)" />
        <strong>选择收件人</strong>
      </div>
      <Segmented block aria-label="收件人" options={team} value={name} onChange={select} />
      <Watermark
        content={[name + ' · ' + version, '仅供审阅']}
        fontSize={13}
        gap={[gap, gap * 0.68]}
        color="#28477c"
        opacity={0.27}
        style={{ ...stack, background: '#e5efff', color: '#243b64', padding: 18, borderRadius: 12 }}
      >
        <div style={row}>
          <Files size={17} aria-hidden />
          图形手册　/　{version}
        </div>
        <svg viewBox="0 0 320 96" width="100%" role="img" aria-label="三种几何图形样张">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={'translate(' + (i * 108 + 52) + ' 48)'}>
              {Array.from({ length: 8 }, (_, j) => (
                <rect
                  key={j}
                  x={-44}
                  y={-14}
                  width="88"
                  height="28"
                  rx={i === 0 ? 14 : i === 1 ? 0 : 6}
                  fill={['#3d5bb2', '#a75036', '#087462'][i]}
                  transform={'rotate(' + (j * 22.5 + i * 12) + ')'}
                  opacity=".58"
                />
              ))}
            </g>
          ))}
        </svg>
        <div style={row}>
          <Avatar size={28} name={name} />
          <span role="status">审阅人　{name}</span>
        </div>
      </Watermark>
      <Typography tone="muted" variant="caption">
        水印间距
      </Typography>
      <Segmented
        block
        aria-label="水印间距"
        options={['紧凑', '标准', '宽松']}
        value={layout}
        onChange={choose}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button variant="secondary" disabled={revision === 1} onClick={() => revise(1)}>
          初版
        </Button>
        <Button disabled={revision === 99} onClick={() => revise((n) => n + 1)}>
          下一版
        </Button>
      </div>
    </Card>
  )
}
