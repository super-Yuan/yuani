import { useState } from 'react'
import { BookOpen, Bookmark } from 'lucide-react'
import { Card, Typography, Segmented, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function ReaderType() {
  const [size, choose] = useState('标准'),
    [saved, save] = useState(false)
  return (
    <Card style={stack}>
      <div style={row}>
        <BookOpen aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>林间书页</strong>
        <Button
          aria-label={saved ? '取消书签' : '添加书签'}
          aria-pressed={saved}
          variant="secondary"
          onClick={() => save(!saved)}
        >
          <Bookmark size={15} aria-hidden fill={saved ? 'currentColor' : 'none'} />
          {saved ? '已收藏' : '收藏'}
        </Button>
      </div>
      <svg
        role="img"
        aria-label="清晨的松林与山脊"
        viewBox="0 0 420 114"
        width="100%"
        style={{ borderRadius: 10 }}
      >
        <rect width="420" height="114" fill="#f4debd" />
        <circle cx="272" cy="52" r="34" fill="#fff9d9" />
        <path d="M0 80L42 61L86 74L184 31L264 77L323 51L420 76V114H0Z" fill="#99b7a6" />
        <path d="M0 80L73 45L126 71L182 60L261 89L375 37L420 52V114H0Z" fill="#468a83" />
        <path d="M0 52Q145 118 263 98T420 75V114H0Z" fill="#1b5554" />
        {Array.from({ length: 24 }, (_, i) => (
          <path
            key={i}
            fill="#133b40"
            transform={
              'translate(' +
              i * 19 +
              ' 114) scale(' +
              (0.19 + (0.43 * Math.abs(11 - i)) / 11 + ((i * 17) % 5) / 14) +
              ')'
            }
            d="M0 0L17-40L9-38L23-77L17-75L29-108L41-75L35-77L49-38L41-40L58 0Z"
          />
        ))}
        <path
          d="M208 23q8-3 13 5 4-9 13-8M230 34q4-2 8 3 3-5 8-5"
          stroke="#0e4243"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <div style={{ ...stack, gap: 6 }}>
        <Typography variant="caption" tone="muted">
          山野通信 · 第十二期
        </Typography>
        <Typography variant="title">雾散之前，沿山脊走</Typography>
        <Typography
          lines={3}
          expandable
          style={{
            fontSize: size === '大字' ? 19 : size === '紧凑' ? 13 : 16,
            lineHeight: size === '紧凑' ? 1.65 : 1.9,
          }}
        >
          天色刚亮，山下的灯还没有熄。我们沿着一条窄窄的石阶往上走，雾气从松针之间穿过。走到半山腰时，第一束光落进了对面的谷地，像一封刚刚拆开的长信。同行的人停住脚步，指给我看远处慢慢浮出云海的屋脊。
        </Typography>
      </div>
      <Segmented
        block
        aria-label="阅读字号"
        options={['紧凑', '标准', '大字']}
        value={size}
        onChange={choose}
      />
    </Card>
  )
}
