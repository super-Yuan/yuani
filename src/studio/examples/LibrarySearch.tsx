import { useState } from 'react'
import { BookOpen, Bookmark, Search } from 'lucide-react'
import { Badge, Button, Card, Input } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const books = [
  { name: '月亮来信', kind: '散文', author: '林禾', bg: '#283e85', fg: '#ebd7ac' },
  { name: '在山谷散步', kind: '旅行', author: '方澄', bg: '#166658', fg: '#b8e0b5' },
  { name: '夏日的调色盘', kind: '设计', author: '沈舟', bg: '#e8a365', fg: '#973c42' },
]
export default function LibrarySearch() {
  const [text, edit] = useState('')
  const [term, search] = useState('')
  const [favorites, save] = useState<string[]>([])
  const results = books.filter((book) =>
    [book.name, book.kind, book.author].some((field) => field.includes(term)),
  )
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .library-hit{animation:library-hit .32s var(--yuani-ease-out) backwards}
 @keyframes library-hit{from{opacity:.1;translate:0 5px}}
 .library-hit button[aria-pressed=true] svg{animation:bookmark-set .32s var(--yuani-ease-out)}
 @keyframes bookmark-set{45%{scale:1.25;rotate:-9deg}}
 }`}</style>
      <div style={row}>
        <BookOpen size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>我的书架</strong>
        <Badge tone="primary">收藏 {favorites.length} 本</Badge>
      </div>
      <Input
        mode="search"
        aria-label="检索图书"
        placeholder="搜索书名、作者或分类"
        value={text}
        onChange={(value) => {
          edit(value)
          if (!value) search('')
        }}
        onSearch={(value) => search(value.trim())}
      />
      <span role="status" style={{ ...muted, overflowWrap: 'anywhere' }}>
        {term
          ? '找到 ' + results.length + ' 本与「' + term + '」相关的书'
          : '共 ' + books.length + ' 本 · 输入关键词后按回车'}
      </span>
      <div style={{ ...stack, gap: 12 }} key={term}>
        {results.map((book, i) => {
          const saved = favorites.includes(book.name)
          return (
            <div
              key={book.name}
              className="library-hit"
              style={{ ...row, flexWrap: 'nowrap', gap: 12, animationDelay: i * 45 + 'ms' }}
            >
              <svg
                width="42"
                height="56"
                viewBox="0 0 42 56"
                style={{ borderRadius: '2px 5px 5px 2px', flex: 'none' }}
                aria-hidden
              >
                <rect width="42" height="56" fill={book.bg} />
                <circle cx="26" cy="19" r="11" fill={book.fg} />
                <path d="M0 42 13 26 21 33 29 25 42 37V56H0Z" fill={book.fg} opacity=".65" />
                <path d="M0 50 19 33 42 47V56H0Z" fill={book.bg} />
                <path d="M4 0v56" stroke="white" opacity=".45" />
                <path d="M12 48H32" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{book.name}</strong>
                <div style={{ ...muted, marginTop: 4 }}>
                  {book.author} · {book.kind}
                </div>
              </div>
              <Button
                variant="secondary"
                style={{
                  width: 36,
                  padding: 0,
                  flex: 'none',
                  color: saved ? 'var(--yuani-primary)' : undefined,
                }}
                aria-label={(saved ? '取消收藏' : '收藏') + book.name}
                aria-pressed={saved}
                onClick={() =>
                  save(saved ? favorites.filter((name) => name !== book.name) : [...favorites, book.name])
                }
              >
                <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden />
              </Button>
            </div>
          )
        })}
        {!results.length && (
          <div
            className="library-hit"
            style={{
              ...stack,
              padding: 20,
              borderRadius: 10,
              justifyItems: 'center',
              background: 'var(--yuani-canvas)',
            }}
          >
            <Search aria-hidden color="var(--yuani-muted)" />
            <strong>换个关键词试试</strong>
            <Button
              variant="secondary"
              onClick={() => {
                edit('')
                search('')
              }}
            >
              显示全部图书
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}
