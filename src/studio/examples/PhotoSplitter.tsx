import { useState } from 'react'
import { Aperture, Columns2 } from 'lucide-react'
import { Card, Badge, Button, Splitter, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, lineHeight: 1.65, color: 'var(--yuani-muted)' }

const grades: Record<string, string[]> = {
  原图: ['#c8e5ed', '#fff7cf', '#69a1b7', '#245169'],
  暮色: ['#ffb378', '#fff3b0', '#c86159', '#622f51'],
  胶片: ['#e4d5a9', '#fff6d5', '#548a7a', '#184842'],
  清冷: ['#bec3ed', '#f5edff', '#827abc', '#353663'],
}

function Scene({ name }: { name: string }) {
  const [sky, sun, hill, tree] = grades[name]
  return (
    <div style={{ position: 'relative', height: '100%', overflow: 'hidden', background: sky }}>
      <svg
        key={name}
        className="studio-grade"
        width="100%"
        height="100%"
        viewBox="0 0 200 196"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={name + '山野风景'}
      >
        <rect width="200" height="196" fill={sky} />
        <circle cx="114" cy="67" r="26" fill={sun} />
        <path d="M0 92L40 72L61 83L94 63L153 93L201 72V197H0Z" fill={hill} />
        <path d="M0 83L95 109L160 76L200 97V197H0Z" fill={tree} />
        <path d="M0 111H200V173H0Z" fill={sky} />
        <path d="M0 117H99L58 120L115 123L32 126L46 128H0ZM200 122H133L172 128L101 131H200Z" fill={hill} />
        <path d="M0 109Q94 162 200 125V196H0Z" fill={tree} />
        {Array.from({ length: 11 }, (_, i) => (
          <path
            key={i}
            d="M0 0L7-16H3L11-31H8L15-53L22-31H19L27-16H23L30 0Z"
            fill={tree}
            transform={'translate(' + (i * 20 - 14) + ' 160) scale(' + (0.3 + Math.abs(i - 5) * 0.21) + ')'}
          />
        ))}
        <path fill={sun} d="M84 136L97 126L110 136V153H84Z" />
        <path fill={hill} d="M80 136L97 121L114 136H108L97 127L86 136ZM94 143H100V153H94Z" />
        <path
          stroke={tree}
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
          d="M75 34q6 -2 9 4 4 -7 11 -6M97 45q4 -2 7 2 3 -5 7 -4"
        />
      </svg>
      <span
        style={{
          position: 'absolute',
          bottom: 10,
          left: 0,
          right: 0,
          textAlign: 'center',
          color: '#fff',
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        {name}
      </span>
    </div>
  )
}
export default function PhotoSplitter() {
  const [ratio, size] = useState(44),
    [name, choose] = useState('暮色')
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){.studio-grade{animation:studio-lens-in .44s var(--yuani-ease-out)} @keyframes studio-lens-in{from{opacity:.3;scale:1.04}}}`}</style>
      <div style={row}>
        <Aperture size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>取景工作室</strong>
        <Badge tone="primary">原图 {ratio}%</Badge>
      </div>
      <Splitter
        aria-label="原图与滤镜比例"
        min={24}
        max={76}
        defaultValue={44}
        value={ratio}
        onChange={size}
        style={{ height: 196 }}
      >
        <Scene name="原图" />
        <Scene name={name} />
      </Splitter>
      <Segmented
        block
        aria-label="风景滤镜"
        value={name}
        options={['暮色', '胶片', '清冷']}
        onChange={choose}
      />
      <div style={row}>
        <span style={{ ...muted, flex: '1 1 108px' }}>拖动中线，双击还原比例。</span>
        <Button variant="secondary" onClick={() => size(50)}>
          <Columns2 size={15} aria-hidden />
          平分画面
        </Button>
      </div>
    </Card>
  )
}
