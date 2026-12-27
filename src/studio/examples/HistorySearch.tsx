import { useState } from 'react'
import { Sparkles, Star, Heart, Sun, Moon, Cloud, Umbrella, Clock, Bell, X, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, Input } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const icons = [
  ['星星', Star],
  ['星光', Sparkles],
  ['爱心', Heart],
  ['太阳', Sun],
  ['月亮', Moon],
  ['云朵', Cloud],
  ['雨伞', Umbrella],
  ['时间', Clock],
  ['提醒', Bell],
] as const
export default function HistorySearch() {
  const [text, edit] = useState('')
  const [term, search] = useState('')
  const [selected, select] = useState('')
  const [history, save] = useState(['太阳', '云朵'])
  function apply(raw: string) {
    const value = raw.trim()
    edit(value)
    search(value)
    if (value) save((items) => [value, ...items.filter((x) => x !== value)].slice(0, 4))
  }
  const results = icons.filter(([name]) => name.includes(term))
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .history-chip,.history-icon{animation:history-in .32s var(--yuani-ease-out) backwards}
 .history-icon button svg{transition:scale .26s var(--yuani-ease-out)}
 .history-icon button:hover svg{scale:1.12}
 @keyframes history-in{from{opacity:.2;translate:0 6px}}
 }`}</style>
      <div style={row}>
        <Sparkles size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>图标库</strong>
        <Badge tone="primary" role="status">
          {selected ? '已选 ' + selected : results.length + ' 个图标'}
        </Badge>
      </div>
      <Input
        mode="search"
        aria-label="查找图标"
        maxLength={16}
        placeholder="试试输入「星」"
        value={text}
        onSearch={apply}
        onChange={(v) => {
          edit(v)
          if (!v) search('')
        }}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={muted}>最近搜索</span>
        <Button variant="secondary" disabled={!history.length} onClick={() => save([])}>
          <RotateCcw aria-hidden size={14} />
          清除记录
        </Button>
      </div>
      <div style={{ ...row, gap: 8 }}>
        {history.map((word) => (
          <span
            key={word}
            className="history-chip"
            style={{ display: 'flex', maxWidth: '100%', minWidth: 0 }}
          >
            <Button
              variant="secondary"
              style={{ minWidth: 0, borderRadius: '8px 0 0 8px', paddingInline: 9 }}
              aria-label={'再次搜索 ' + word}
              onClick={() => apply(word)}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {word}
              </span>
            </Button>
            <Button
              variant="secondary"
              style={{ borderRadius: '0 8px 8px 0', borderLeft: 0, paddingInline: 7 }}
              aria-label={'移除记录 ' + word}
              onClick={() => save(history.filter((x) => x !== word))}
            >
              <X size={14} aria-hidden />
            </Button>
          </span>
        ))}
        {!history.length && <span style={muted}>暂无记录，输入关键词并按回车。</span>}
      </div>
      <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }} key={term}>
        {results.map(([name, Icon], i) => (
          <div className="history-icon" style={{ animationDelay: i * 27 + 'ms' }} key={name}>
            <Button
              variant={name === selected ? 'primary' : 'secondary'}
              aria-pressed={name === selected}
              style={{ width: '100%', gap: 6, padding: '8px 4px', flexWrap: 'wrap' }}
              onClick={() => select(name === selected ? '' : name)}
            >
              <Icon size={16} aria-hidden />
              {name}
            </Button>
          </div>
        ))}
      </div>
      {!results.length && (
        <Button variant="secondary" onClick={() => apply('')}>
          没有匹配项，查看全部
        </Button>
      )}
    </Card>
  )
}
