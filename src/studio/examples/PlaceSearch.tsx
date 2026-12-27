import { useEffect, useState } from 'react'
import { MapPin, Compass } from 'lucide-react'
import { Badge, Button, Card, Input } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const places = [
  { name: '湖滨公园', x: 94, y: 45, distance: '320 m' },
  { name: '云杉公园', x: 328, y: 76, distance: '1.4 km' },
  { name: '水岸剧场', x: 249, y: 45, distance: '860 m' },
  { name: '中央图书馆', x: 173, y: 90, distance: '540 m' },
]
export default function PlaceSearch() {
  const [text, edit] = useState('')
  const [query, lookup] = useState<string | null>(null)
  const [term, settle] = useState('')
  const [selected, choose] = useState('')
  const results = places.filter((p) => p.name.includes(term))
  const pending = query !== null
  useEffect(() => {
    if (query === null) return
    const job = setTimeout(() => {
      settle(query)
      lookup(null)
      choose('')
    }, 600)
    return () => clearTimeout(job)
  }, [query])
  function reset() {
    lookup(null)
    choose('')
    settle('')
  }
  function search(value: string) {
    edit(value)
    lookup(value.trim())
  }
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .place-pin{animation:place-land .42s cubic-bezier(.25,1.38,.48,1) backwards}
 @keyframes place-land{from{opacity:.2;translate:0 -11px}}
 .place-glow{animation:place-react 1.25s var(--yuani-ease-out) both;transform-box:fill-box;transform-origin:center}
 @keyframes place-react{from{scale:.28;opacity:.75}to{scale:1.2;opacity:0}}
 }`}</style>
      <div style={row}>
        <Compass color="var(--yuani-primary)" size={18} aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>附近地点</strong>
        <Badge tone="neutral">模拟查询</Badge>
      </div>
      <Input
        mode="search"
        aria-label="查询地点"
        placeholder="输入地点名称"
        loading={pending}
        value={text}
        onChange={(v) => {
          edit(v)
          lookup(null)
          if (!v) reset()
        }}
        onSearch={search}
      />
      <div role="group" aria-label="快捷查询" style={{ ...row, gap: 8 }}>
        {['公园', '剧场', '图书馆'].map((tag) => (
          <Button
            key={tag}
            style={{ flex: '1 0 auto', paddingInline: 8 }}
            variant={tag === term ? 'primary' : 'secondary'}
            aria-pressed={tag === term}
            onClick={() => search(tag)}
          >
            {tag}
          </Button>
        ))}
      </div>
      <svg width="100%" viewBox="0 0 420 126" aria-hidden style={{ borderRadius: 12 }}>
        <rect width="420" height="126" fill="#f2ecda" />
        <path d="M0 0H135L98 72 0 55ZM270 126 302 31 420 46V126Z" fill="#bddfc9" />
        <path
          fill="none"
          stroke="#abd8f0"
          strokeWidth="22"
          d="M-20 107Q95 48 194 116 257 143 284 64T450 16"
        />
        <path
          fill="none"
          stroke="#fff"
          strokeWidth="8"
          d="M-20 18 321 71 436 63M0 60 180 90 372 92M146-20 87 140M241-10 170 143M384-22 307 140"
        />
        {results.map(({ x, y, name }, i) => (
          <g key={name} transform={'translate(' + x + ' ' + y + ')'}>
            <g key={selected} className="place-pin" style={{ animationDelay: i * 48 + 'ms' }}>
              <circle cy={11} r={4} fill="#253e61" opacity=".4" />
              {selected === name && (
                <circle className="place-glow" cy={11} r={21} fill="var(--yuani-primary)" />
              )}
              <MapPin
                x={-16}
                y={-20}
                size={32}
                color={selected === name ? 'var(--yuani-primary)' : '#31435a'}
                fill="white"
              />
            </g>
          </g>
        ))}
      </svg>
      <span role="status" style={muted}>
        {pending
          ? '正在查询附近地点…'
          : selected
            ? '已选择 ' + selected
            : results.length
              ? '找到 ' + results.length + ' 处地点，点击选择'
              : '未找到地点，请尝试上方分类。'}
      </span>
      <div style={{ ...stack, gap: 8 }}>
        {results.map((p) => (
          <Button
            key={p.name}
            disabled={pending}
            aria-label={'选择' + p.name}
            variant="secondary"
            aria-pressed={p.name === selected}
            style={{
              justifyContent: 'space-between',
              color: selected === p.name ? 'var(--yuani-primary)' : undefined,
              borderColor: selected === p.name ? 'var(--yuani-primary)' : undefined,
            }}
            onClick={() => choose(p.name)}
          >
            {p.name}
            <span style={muted}>{p.distance}</span>
          </Button>
        ))}
      </div>
    </Card>
  )
}
