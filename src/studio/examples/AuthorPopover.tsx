import { useState } from 'react'
import { Bookmark, Check, UserPlus } from 'lucide-react'
import { Avatar, Badge, Button, Card, Popover } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

export default function AuthorPopover() {
  const [following, follow] = useState(false)
  const [saved, save] = useState(false)
  return (
    <Card style={stack}>
      <style>{`
   @media(prefers-reduced-motion:no-preference){
    .author-print .author-sun,.author-print .author-birds{transition:translate .6s var(--yuani-ease-out)}
    .author-print:hover .author-sun{translate:0 -8px}
    .author-print:hover .author-birds{translate:12px -4px}
    .author-bookmark[aria-pressed=true] svg{animation:author-bookmark-pop .36s var(--yuani-ease-out)}
    @keyframes author-bookmark-pop{from{scale:.7}60%{scale:1.18}}
   }
  `}</style>
      <svg
        className="author-print"
        role="img"
        aria-label="海岸落日与飞鸟版画"
        viewBox="0 0 360 180"
        style={{ display: 'block', width: '100%', borderRadius: 12 }}
      >
        <rect width="360" height="180" fill="#e4edde" />
        <circle className="author-sun" cx="241" cy="92" r="58" fill="#ff985a" />
        <path d="M0 96Q48 60 104 86T195 99L260 104H360V180H0Z" fill="#66babb" />
        <path d="M0 118Q45 131 104 119T248 116T360 104V180H0Z" fill="#1d78a0" />
        <path d="M0 104Q76 101 129 141Q207 181 287 138Q324 121 360 119V180H0Z" fill="#154476" />
        <path d="M0 126Q60 118 137 180H0Z M228 180Q315 135 360 134V180Z" fill="#0d2953" />
        <path
          d="M196 109h76M217 117h52M233 124h33"
          stroke="#f8d9a4"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <g className="author-birds" fill="none" stroke="#133654" strokeWidth="3" strokeLinecap="round">
          <path d="M64 51q15-2 21 8 5-15 25-17 M121 37q10-2 15 5 8-10 17-9 M115 64q8-3 14 2 3-6 13-9" />
        </g>
      </svg>
      <div style={row}>
        <div style={{ ...stack, gap: 4, marginRight: 'auto' }}>
          <strong style={{ fontSize: 17 }}>海岸来信</strong>
          <span style={muted}>丝网版画 · 第 06 幅</span>
        </div>
        <Button
          className="author-bookmark"
          variant="secondary"
          aria-label="收藏作品"
          aria-pressed={saved}
          onClick={() => save(!saved)}
        >
          <Bookmark size={16} aria-hidden fill={saved ? 'currentColor' : 'none'} />
          {saved ? '已收藏' : '收藏'}
        </Button>
      </div>
      <div style={{ ...row, borderTop: '1px solid var(--yuani-border)', paddingTop: 14 }}>
        <Popover
          trigger="hover"
          aria-label="作者名片"
          content={
            <span style={{ ...stack, gap: 12 }}>
              <span style={row}>
                <Avatar name="林岚" size={44} tone="info" />
                <span style={{ ...stack, gap: 2 }}>
                  <strong>林岚</strong>
                  <span style={muted}>独立插画师 · 厦门</span>
                </span>
              </span>
              <span style={muted}>用有限的色彩，记录海岸与四季的变化。</span>
              <span style={row}>
                <Badge tone="info">24 幅作品</Badge>
                <Badge>{following ? '317' : '316'} 人关注</Badge>
              </span>
              <Button onClick={() => follow(!following)} variant={following ? 'secondary' : 'primary'}>
                {following ? <Check size={15} aria-hidden /> : <UserPlus size={15} aria-hidden />}
                {following ? '取消关注' : '关注作者'}
              </Button>
            </span>
          }
        >
          <Button aria-label="查看林岚的名片" variant="secondary" style={{ paddingInline: 8 }}>
            <Avatar name="林岚" size={24} tone="info" />
            <span>林岚</span>
          </Button>
        </Popover>
        {following ? <Badge tone="success">已关注</Badge> : <span style={muted}>悬停或点击查看名片</span>}
      </div>
    </Card>
  )
}
