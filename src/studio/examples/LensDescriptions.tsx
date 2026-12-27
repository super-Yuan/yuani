import { useId, useState } from 'react'
import { Camera, Aperture } from 'lucide-react'
import { Card, Descriptions, Button, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

const shots = [
  {
    title: '蓝调时刻',
    length: '35 mm',
    iso: 400,
    time: '1/60 s',
    aperture: 'ƒ/2.8',
    sky: '#385ca2',
    light: '#ffbe82',
    land: '#163667',
    sun: 66,
  },
  {
    title: '晨起薄雾',
    length: '85 mm',
    iso: 100,
    time: '1/500 s',
    aperture: 'ƒ/5.6',
    sky: '#98ced0',
    light: '#fff4d8',
    land: '#306969',
    sun: 43,
  },
]
export default function LensDescriptions() {
  const id = useId()
  const [index, select] = useState(0)
  const [details, expand] = useState(false)
  const shot = shots[index]
  return (
    <Card style={stack}>
      <div style={row}>
        <Camera aria-hidden color="var(--yuani-primary)" size={18} />
        <strong style={{ marginRight: 'auto' }}>拍摄参数</strong>
        <Segmented
          aria-label="选择照片"
          options={shots.map((x) => x.title)}
          value={shot.title}
          onChange={(v) => select(shots.findIndex((x) => x.title === v))}
        />
      </div>
      <svg viewBox="0 0 420 138" width="100%" role="img" aria-label={shot.title} style={{ borderRadius: 10 }}>
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor={shot.sky} />
            <stop offset="1" stopColor={shot.light} />
          </linearGradient>
        </defs>
        <rect width="420" height="138" fill={'url(#' + id + ')'} />
        <circle cx={index ? 142 : 291} cy={shot.sun} r="27" fill="#fff4ca" />
        <g fill={shot.land}>
          <path opacity=".3" d="M0 54 45 41 112 78 186 42 249 79 370 28 420 61V138H0Z" />
          <path opacity=".55" d="M0 66Q58 55 123 88T280 87L420 63V138H0Z" />
          <path d="M0 76Q160 150 420 87V138H0Z" />
          {Array.from({ length: 36 }, (_, i) => (
            <path
              key={i}
              d="M-8 0 0-40 8 0Z"
              transform={
                'translate(' +
                i * 12 +
                ' ' +
                (i < 8 ? 84 + i * 4 : 118 + 12 * Math.sin(i / 7)) +
                ') scale(' +
                (0.6 + ((i * 7) % 9) * 0.085) +
                ')'
              }
            />
          ))}
        </g>
        <path
          d="M205 31q6-4 11 1 6-7 12-6m-2 15q5-3 9 1 5-6 9-5"
          fill="none"
          stroke="white"
          strokeWidth="2"
        />
      </svg>
      <Descriptions
        key={index}
        bordered
        layout="vertical"
        items={[
          { label: '焦距', value: shot.length },
          { label: '光圈', value: shot.aperture },
          { label: '快门速度', value: shot.time },
          { label: '感光度', value: 'ISO ' + shot.iso },
          ...(details
            ? [
                { label: '镜头', value: shot.length + ' 定焦镜头' },
                { label: '文件格式', value: 'RAW + JPEG' },
              ]
            : []),
        ]}
      />
      <Button variant="secondary" aria-expanded={details} onClick={() => expand(!details)}>
        <Aperture size={16} aria-hidden />
        {details ? '收起参数' : '更多参数'}
      </Button>
    </Card>
  )
}
