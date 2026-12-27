import { useState } from 'react'
import { Layers, Image, FileText, Film, FolderOpen } from 'lucide-react'
import { Badge, Button, Card, Select } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const options = [
  { value: '海报', icon: <Image size={17} /> },
  { value: '文档', icon: <FileText size={17} /> },
  { value: '视频', icon: <Film size={17} /> },
]
const files = [
  ['风与山谷', '海报', '3.2 MB'],
  ['拍摄日程', '文档', '128 KB'],
  ['林间行走', '视频', '18 MB'],
  ['雾色清晨', '海报', '2.7 MB'],
]
export default function FilterMulti() {
  const [types, setTypes] = useState<string[]>([])
  const shown = files.filter(([, type]) => !types.length || types.includes(type))
  return (
    <Card style={stack}>
      <style>{`
    @media(prefers-reduced-motion:no-preference){
      .filter-multi-row{animation:filter-multi-in var(--yuani-duration-slow) var(--yuani-ease-out) backwards}
      @keyframes filter-multi-in{from{opacity:.1;translate:0 6px}}
    }
  `}</style>
      <div style={row}>
        <Layers size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>拍摄素材</strong>
        <Badge tone="primary" role="status">
          {shown.length} 份
        </Badge>
      </div>
      <div className="yuani-field">
        内容类型
        <Select
          mode="multiple"
          searchable={false}
          aria-label="内容类型"
          options={options}
          value={types}
          onChange={setTypes}
          placeholder="全部类型"
        />
      </div>
      <div style={{ ...stack, gap: 12 }} key={types.join()}>
        {shown.map(([name, type, size], i) => (
          <div
            key={name}
            className="filter-multi-row"
            style={{ ...row, animationDelay: i * 36 + 'ms', gap: 12 }}
          >
            <span
              style={{
                display: 'grid',
                placeItems: 'center',
                width: 48,
                height: 40,
                borderRadius: 8,
                overflow: 'hidden',
                background: type === '视频' ? 'var(--yuani-success-soft)' : 'var(--yuani-primary-soft)',
                color: type === '视频' ? 'var(--yuani-success-text)' : 'var(--yuani-primary)',
              }}
              aria-hidden
            >
              {type === '海报' ? (
                <svg viewBox="0 0 48 40">
                  <rect width="48" height="40" fill={name === '雾色清晨' ? '#d8ccfc' : '#ffd6ae'} />
                  <circle cx="31" cy="14" r="8" fill="#fff7cb" />
                  <path fill="#77829c" d="M0 25L12 11 48 40H0Z" />
                  <path fill={name === '雾色清晨' ? '#594d94' : '#227d81'} d="M0 37L39 17 48 21V40H0Z" />
                </svg>
              ) : (
                options.find((o) => o.value === type)?.icon
              )}
            </span>
            <div style={{ ...stack, gap: 2, marginRight: 'auto' }}>
              <strong>{name}</strong>
              <span style={muted}>{type}</span>
            </div>
            <span style={muted}>{size}</span>
          </div>
        ))}
      </div>
      <Button variant="secondary" disabled={!types.length} onClick={() => setTypes([])}>
        <FolderOpen size={16} aria-hidden />
        查看全部素材
      </Button>
    </Card>
  )
}
