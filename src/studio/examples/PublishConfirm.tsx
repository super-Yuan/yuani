import { useState } from 'react'
import { Megaphone, Send, Undo2 } from 'lucide-react'
import { Badge, Button, Card, Input, Popconfirm } from '../../lib/Primitives.tsx'

export default function PublishConfirm() {
  const [title, rename] = useState('沿河散步 · 影像小展')
  const [published, publish] = useState(false)
  const name = title.trim()
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <style>{`
      @media(prefers-reduced-motion:no-preference){
        .notice-cover circle{transition:transform var(--yuani-duration-slow) var(--yuani-ease-out)}
        .notice-status{animation:notice-enter var(--yuani-duration-slow) var(--yuani-ease-out)}
        @keyframes notice-enter{from{opacity:.2;translate:0 4px}}
      }
    `}</style>
      <div style={row}>
        <Megaphone size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>活动预告</strong>
        <Badge tone={published ? 'success' : 'neutral'} role="status">
          {published ? '已发布' : '草稿'}
        </Badge>
      </div>
      <div style={{ ...row, gap: 14, padding: 14, borderRadius: 10, background: 'var(--yuani-canvas)' }}>
        <svg
          className="notice-cover"
          width="62"
          height="76"
          viewBox="0 0 62 76"
          style={{ borderRadius: 8 }}
          aria-hidden
        >
          <rect width="62" height="76" fill="#c5e7ee" />
          <circle
            cx="39"
            cy="23"
            r="12"
            fill="#fcab64"
            style={{ transform: published ? 'translateY(-5px)' : 'translateY(5px)' }}
          />
          <path fill="#61b9ad" d="M0 39 18 24 38 43 62 29V76H0Z" />
          <path fill="#286591" d="M0 26 34 51 62 41V76H0Z" />
          <path fill="#f8f4df" d="M31 48 Q69 52 38 58 Q11 65 53 76H17Q-1 64 30 57Q58 52 31 48" />
        </svg>
        <div style={{ flex: '1 1 110px', minWidth: 0 }}>
          <strong style={{ fontSize: 15 }}>{name || '未命名活动'}</strong>
          <div style={{ fontSize: 12, color: 'var(--yuani-muted)', marginTop: 6 }}>周六 14:00 · 岸边画廊</div>
        </div>
      </div>
      <label className="yuani-field" style={{ gap: 8 }}>
        预告标题
        <Input
          value={title}
          maxLength={28}
          readOnly={published}
          onChange={(e) => rename(e.currentTarget.value)}
          aria-invalid={!name}
        />
        {!name && <span role="alert">请填写标题</span>}
      </label>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span
          className="notice-status"
          key={String(published)}
          style={{ fontSize: 13, color: 'var(--yuani-muted)' }}
        >
          {published ? '全组可见' : '仅自己可见'}
        </span>
        <Popconfirm
          title={published ? '撤回活动预告？' : '向全组发布？'}
          description={
            published ? '撤回后仅自己可见，可以继续编辑。' : '成员将看到「' + name + '」。发布后可以撤回。'
          }
          disabled={!name}
          confirmText={published ? '确认撤回' : '确认发布'}
          onConfirm={() => publish(!published)}
        >
          <Button variant={published ? 'secondary' : 'primary'}>
            {published ? <Undo2 size={15} aria-hidden /> : <Send size={15} aria-hidden />}
            {published ? '撤回预告' : '发布预告'}
          </Button>
        </Popconfirm>
      </div>
    </Card>
  )
}
