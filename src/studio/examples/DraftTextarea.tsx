import { useState } from 'react'
import { NotebookPen, Plus, Save } from 'lucide-react'
import { Badge, Button, Card, Input } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const lines = ['潮水退去，露出石缝里的小螃蟹。', '两只白鹭掠过水面。', '回去的路上，灯塔亮了。']
export default function DraftTextarea() {
  const [saved, save] = useState('沿着防波堤走到尽头，风里有海盐的味道。')
  const [draft, edit] = useState(saved)
  const [version, bump] = useState(0)
  const next = lines.find((line) => !draft.includes(line))
  const changed = draft !== saved
  const append = draft + (draft && !draft.endsWith('\n') ? '\n' : '') + (next ?? '')
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .draft-boat{animation:draft-tide 5s ease-in-out 1}
 .draft-stamp{animation:draft-stamp .36s var(--yuani-ease-out)}
 @keyframes draft-tide{0%{translate:-24px 1px}60%{translate:-8px -2px}}
 @keyframes draft-stamp{from{opacity:.2;scale:.84}}
 }`}</style>
      <div style={row}>
        <NotebookPen aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>海边随笔</strong>
        <Badge tone={changed ? 'warning' : 'success'} role="status">
          <span key={version} className="draft-stamp">
            {changed ? '未保存' : version ? '已保存' : '本页草稿'}
          </span>
        </Badge>
      </div>
      <svg viewBox="0 0 420 92" width="100%" style={{ borderRadius: 10 }} aria-hidden>
        <rect width="420" height="92" fill="#ffdfbf" />
        <circle cx="295" cy="36" r="25" fill="#fff9d9" />
        <path d="M0 24Q67 5 124 39L190 54 306 60 420 27V92H0Z" fill="#e5a892" />
        <path d="M0 45Q48 19 131 49T275 58L420 40V92H0Z" fill="#637c98" />
        <rect y="51" width="420" height="41" fill="#2a91a0" />
        <path
          d="M0 62H87M264 56H323M280 61H301M312 66H391M80 74H224M123 67h40M15 80H66M224 83h39M303 79h117"
          stroke="#aeeae0"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <g className="draft-boat">
          <path d="M169 65h48l-8 7h-32Z" fill="#26375e" />
          <path d="M194 19V62H171Z" fill="#fff7d7" />
          <path d="M198 33v29h16Z" fill="#ffa97b" />
        </g>
        <path
          d="M93 18q5-3 12 2 4-6 10-6m-42 8q4 1 7 5 5-5 11-4"
          stroke="#6d5364"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <label className="yuani-field">
        随笔正文
        <Input
          mode="textarea"
          aria-label="随笔正文"
          rows={2}
          autoSize
          maxRows={6}
          maxLength={120}
          showCount
          value={draft}
          onChange={edit}
          placeholder="记下一段沿途所见"
        />
      </label>
      <div style={row}>
        <Button variant="secondary" disabled={!next || append.length > 120} onClick={() => edit(append)}>
          <Plus size={15} aria-hidden />
          续写一句
        </Button>
        <Button variant="secondary" disabled={!changed} onClick={() => edit(saved)}>
          恢复草稿
        </Button>
        <Button
          style={{ flex: '1 0 auto' }}
          disabled={!changed || !draft.trim()}
          onClick={() => {
            save(draft)
            bump((n) => n + 1)
          }}
        >
          <Save size={15} aria-hidden />
          保存草稿
        </Button>
      </div>
      <div style={muted}>草稿保留在当前示例中，重置后恢复初始内容。</div>
    </Card>
  )
}
