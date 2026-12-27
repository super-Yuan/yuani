import { useLayoutEffect, useRef, useState } from 'react'
import { BookOpen, Bookmark } from 'lucide-react'
import { BackTop, Button, Card } from '../../lib/Primitives.tsx'
const pages = [
  [
    '出发',
    '凌晨四点，山脚的面包房已经点灯。我们把两只还热着的面包放进背包，沿着石阶往山脊走。',
    '路过最后一户人家，檐下的风铃轻轻响了一声。',
  ],
  [
    '雾里',
    '走到半山腰，云低得像是伸手就能碰到。松针上的露水一滴一滴落下来，接住了远处的钟声。',
    '雾中只看得到前面三四级台阶。我们停下来听，一只鸟在山谷的另一边叫了几声。',
  ],
  [
    '第一束光',
    '最先亮起来的是山顶那块白石。它从雾里露出一个角，染上橘红，又一点点铺开。',
    '等我们坐定，整个山谷都成了浅金色。面包只剩下一点余温，恰好分给两个人。',
  ],
  [
    '下山',
    '回程的路上，雾已经散了。山脚的屋顶挨得很近，像摊在手心的一小叠明信片。',
    '早晨经过的面包房开了门，空气里又飘来黄油的香气。',
  ],
]
export default function StoryBackTop() {
  const scroll = useRef<HTMLDivElement>(null),
    bookmark = useRef<HTMLDivElement>(null)
  const [percent, setPercent] = useState(0)
  function jump(behavior: ScrollBehavior) {
    const area = scroll.current!,
      mark = bookmark.current!
    area.scrollTo({
      top: area.scrollTop + mark.getBoundingClientRect().top - area.getBoundingClientRect().top,
      behavior,
    })
  }
  useLayoutEffect(() => jump('instant'), [])
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <BookOpen size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>雾散之前</strong>
        <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums', color: 'var(--yuani-muted)' }}>
          已读 {percent}%
        </span>
      </div>
      <div style={{ position: 'relative' }}>
        <div
          ref={scroll}
          role="region"
          aria-label="阅读正文"
          tabIndex={0}
          style={{
            height: 246,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            borderRadius: 10,
            background: 'var(--yuani-canvas)',
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--yuani-border) transparent',
          }}
          onScroll={(e) => {
            const area = e.currentTarget
            setPercent(
              Math.round((100 * area.scrollTop) / Math.max(1, area.scrollHeight - area.clientHeight)),
            )
          }}
        >
          <svg viewBox="0 0 420 98" aria-hidden style={{ display: 'block', width: '100%' }}>
            <rect width="420" height="98" fill="#f7d7ba" />
            <circle cx="274" cy="54" r="30" fill="#fff7cd" />
            <path d="M0 30 95 57 151 23 200 51 246 36 290 61 366 25 420 51V98H0Z" fill="#b4adac" />
            <path d="M0 42Q76 34 154 58T302 58L420 28V98H0Z" fill="#839699" />
            <path d="M0 74 88 51 152 72 223 78 309 67 420 50V98H0Z" fill="#436b74" />
            <path d="M0 92Q85 101 177 83T420 66V98H0Z" fill="#214554" />
          </svg>
          {pages.map(([title, a, b], index) => (
            <div
              key={title}
              ref={index === 1 ? bookmark : undefined}
              style={{
                padding: '16px 56px 4px 16px',
                display: 'grid',
                gap: 12,
                fontFamily: 'Georgia, SimSun, serif',
                fontSize: 15,
                lineHeight: 1.9,
              }}
            >
              <strong style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 17 }}>
                <span style={{ fontStyle: 'italic', fontWeight: 400, color: 'var(--yuani-muted)' }}>
                  0{index + 1}
                </span>
                {title}
                {index === 1 && (
                  <Bookmark
                    size={14}
                    aria-label="上次读到这里"
                    color="var(--yuani-primary)"
                    fill="var(--yuani-primary)"
                  />
                )}
              </strong>
              <span>{a}</span>
              <span>{b}</span>
            </div>
          ))}
          <div
            style={{ textAlign: 'center', padding: '16px 0 52px', fontSize: 12, color: 'var(--yuani-muted)' }}
          >
            · 完 ·
          </div>
        </div>
        <BackTop container={scroll} threshold={60} />
      </div>
      <Button
        variant="secondary"
        onClick={() =>
          jump(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')
        }
      >
        <Bookmark size={15} aria-hidden />
        跳至书签
      </Button>
    </Card>
  )
}
