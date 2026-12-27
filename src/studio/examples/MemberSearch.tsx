import { useId, useRef, useState } from 'react'
import { Check, Search, SearchX, X } from 'lucide-react'
import { Card, Input } from '../../lib/Primitives.tsx'

const members = [
  { name: '林知夏', role: '产品设计师', tone: 'primary' },
  { name: '周言', role: '交互设计师', tone: 'success' },
  { name: '陈一舟', role: '用户研究员', tone: 'warning' },
]

export default function MemberSearch() {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [member, select] = useState(members[0])
  const results = members.filter(({ name, role }) => (name + role).includes(query.trim()))

  function clear() {
    setQuery('')
    input.current?.focus()
  }

  return (
    <Card style={{ width: '100%', display: 'grid', gap: 12 }}>
      <style>{`
        .member-search-action { display: flex; align-items: center; gap: 12px; padding: 8px 12px;
          background: none; color: inherit; border: 0; border-radius: var(--yuani-radius-md);
          font: inherit; cursor: pointer; text-align: left; }
        .member-search-action:hover { background: var(--yuani-canvas); }
        .member-search-action[aria-pressed=true] { background: var(--yuani-primary-soft); color: var(--yuani-primary); }
        .member-search-action:focus-visible { outline: 2px solid var(--yuani-primary); outline-offset: 2px; }
        @media (prefers-reduced-motion: no-preference) {
          .member-search-action { transition: background-color var(--yuani-duration-base), color var(--yuani-duration-base); }
          .member-search-action[aria-pressed=true] svg { animation: member-check var(--yuani-duration-base) var(--yuani-ease-out); }
          @keyframes member-check { from { opacity: 0; scale: .65; } }
        }
      `}</style>
      <div className="yuani-field">
        <div className="yuani-field-heading">
          <label htmlFor={id}>选择协作者</label>
          <span role="status" style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
            已选 {member.name}
          </span>
        </div>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search aria-hidden size={16} style={{ position: 'absolute', left: 12, pointerEvents: 'none' }} />
          <Input
            ref={input}
            id={id}
            value={query}
            placeholder="搜索姓名或职位"
            style={{ paddingInline: 36 }}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && !e.nativeEvent.isComposing) clear()
            }}
          />
          {query && (
            <button
              className="member-search-action"
              type="button"
              aria-label="清空搜索"
              style={{ position: 'absolute', right: 4, padding: 6 }}
              onClick={clear}
            >
              <X aria-hidden size={16} />
            </button>
          )}
        </div>
      </div>
      <div
        role="group"
        aria-label="匹配的成员"
        style={{ display: 'grid', minHeight: 182, gap: 4, alignContent: 'start' }}
      >
        {results.map((person) => (
          <button
            key={person.name}
            className="member-search-action"
            type="button"
            aria-pressed={member === person}
            onClick={() => select(person)}
          >
            <span
              aria-hidden
              style={{
                width: 36,
                lineHeight: '36px',
                textAlign: 'center',
                borderRadius: '50%',
                background: 'var(--yuani-' + person.tone + '-soft)',
                color: 'var(--yuani-' + person.tone + '-text, var(--yuani-primary))',
                boxShadow: '0 0 0 2px var(--yuani-surface)',
              }}
            >
              {person.name[0]}
            </span>
            <span style={{ display: 'grid', flex: 1, gap: 2 }}>
              <strong>{person.name}</strong>
              <span style={{ color: 'var(--yuani-muted)', fontSize: 12 }}>{person.role}</span>
            </span>
            {member === person && <Check aria-hidden size={17} />}
          </button>
        ))}
        {!results.length && (
          <div
            role="status"
            style={{
              display: 'grid',
              justifyItems: 'center',
              gap: 12,
              paddingTop: 52,
              color: 'var(--yuani-muted)',
            }}
          >
            <SearchX size={24} aria-hidden /> 未找到匹配的成员
          </div>
        )}
      </div>
    </Card>
  )
}
