import { useState } from 'react'
import { BookMarked, Bookmark } from 'lucide-react'
import { Badge, Button, Card, Checkbox, List, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const essays = [
  { name: '松林来信', minutes: 5, category: '自然', sky: '#f6e4bb', light: '#e49447', ink: '#23675b' },
  { name: '湖上的月亮', minutes: 8, category: '夜游', sky: '#637ab2', light: '#fff1b5', ink: '#283f71' },
  { name: '海风车站', minutes: 4, category: '旅行', sky: '#f0b5a4', light: '#fff3c9', ink: '#854957' },
]
function toggle(items: string[], name: string) {
  return items.includes(name) ? items.filter((item) => item !== name) : [...items, name]
}
export default function JournalList() {
  const [filter, choose] = useState('全部')
  const [read, mark] = useState(['海风车站'])
  const [saved, save] = useState<string[]>([])
  const visible = essays.filter(({ name }) =>
    filter === '未读' ? !read.includes(name) : filter === '收藏' ? saved.includes(name) : true,
  )
  const minutes = essays.reduce((total, item) => total + (read.includes(item.name) ? 0 : item.minutes), 0)
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .journal-favorite[aria-pressed=true] svg{animation:journal-save .4s cubic-bezier(.2,.96,.4,1.5)}
 @keyframes journal-save{from{scale:.6;translate:0 -3px}}
 }`}</style>
      <div style={row}>
        <BookMarked aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>阅读清单</strong>
        <Badge tone={minutes ? 'primary' : 'success'} role="status">
          已读 {read.length} / {essays.length}
        </Badge>
      </div>
      <Segmented
        block
        aria-label="筛选文章"
        options={['全部', '未读', '收藏']}
        value={filter}
        onChange={choose}
      />
      <List
        aria-label="文章"
        items={visible}
        rowKey={(entry) => entry.name}
        empty={filter === '收藏' ? '点击书签，收藏想读的文章。' : '已经全部读完。'}
        footer={minutes ? '剩余阅读时间约 ' + minutes + ' 分钟。' : '今天的阅读计划已完成。'}
        renderItem={({ name, minutes, sky, light, ink, category }) => {
          const done = read.includes(name),
            active = saved.includes(name)
          return (
            <div style={{ ...row, flexWrap: 'nowrap' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  flex: 1,
                  minWidth: 0,
                  cursor: 'pointer',
                }}
              >
                <Checkbox
                  aria-label={'已读' + name}
                  checked={done}
                  onChange={() => mark(toggle(read, name))}
                />
                <svg viewBox="0 0 44 55" width="44" height="55" style={{ flex: 'none' }} aria-hidden>
                  <rect width="44" height="55" rx="4" fill={sky} />
                  <circle cx="26" cy="16" r="9" fill={light} />
                  <path d="M0 36 17 20 29 31 37 24 44 28V51H0Z" fill={ink} opacity=".55" />
                  <path d="M0 31Q10 25 22 37T44 36V51Q44 55 40 55H4Q0 55 0 51Z" fill={ink} />
                  <path d="M5 0V55" stroke="#192235" opacity=".18" />
                  <path d="M12 45H34M12 49H25" stroke="#fff7eb" strokeWidth="1.4" />
                </svg>
                <span style={{ ...stack, gap: 4 }}>
                  <strong
                    style={{
                      color: done ? 'var(--yuani-muted)' : 'var(--yuani-text)',
                      textDecoration: done ? 'line-through' : undefined,
                    }}
                  >
                    {name}
                  </strong>
                  <span style={muted}>
                    {category} · {minutes} 分钟
                  </span>
                </span>
              </label>
              <Button
                aria-label={(active ? '取消收藏' : '收藏') + name}
                aria-pressed={active}
                className="journal-favorite"
                variant="secondary"
                onClick={() => save(toggle(saved, name))}
                style={{
                  border: 0,
                  padding: 8,
                  color: active ? 'var(--yuani-primary)' : 'var(--yuani-muted)',
                }}
              >
                <Bookmark size={18} aria-hidden fill={active ? 'currentColor' : 'none'} />
              </Button>
            </div>
          )
        }}
      />
    </Card>
  )
}
