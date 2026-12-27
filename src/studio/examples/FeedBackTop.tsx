import { useRef, useState } from 'react'
import { CheckCheck, MessagesSquare, ArrowDown } from 'lucide-react'
import { Avatar, BackTop, Badge, Button, Card } from '../../lib/Primitives.tsx'
const messages = [
  ['夏可', '09:00', '春日市集的路线图已经放在共享文件夹了。'],
  ['黎青', '09:12', '我来补上自行车停放点。'],
  ['苏云', '09:15', '入口附近的树荫可以留给旧书摊。'],
  ['夏可', '09:27', '好，那我把阅读区也挪到这一侧。'],
  ['黎青', '09:46', '志愿者名单更新好了，周末见。'],
  ['夏可', '10:12', '请大家在北门碰头，先领取胸牌。'],
  ['苏云', '10:18', '我会带上手写路牌和两盒彩色笔。'],
  ['黎青', '10:29', '入口旁边的茶水点也准备好了。'],
]
export default function FeedBackTop() {
  const box = useRef<HTMLDivElement>(null),
    unread = useRef<HTMLDivElement>(null)
  const [read, mark] = useState(false)
  function jump() {
    const floating = box.current!,
      divider = unread.current!
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    floating.scrollTo({
      top: floating.scrollTop + divider.getBoundingClientRect().top - floating.getBoundingClientRect().top,
      behavior,
    })
    divider.focus({ preventScroll: true })
  }
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <MessagesSquare size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>市集筹备组</strong>
        <Badge tone={read ? 'success' : 'primary'}>{read ? '全部已读' : '3 条未读'}</Badge>
      </div>
      <div style={{ position: 'relative' }}>
        <div
          tabIndex={0}
          role="region"
          aria-label="聊天记录"
          ref={box}
          style={{
            height: 254,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--yuani-border) transparent',
          }}
        >
          {messages.map(([name, time, text], i) => (
            <div key={time}>
              {i === 5 && (
                <div
                  tabIndex={-1}
                  ref={unread}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    color: read ? 'var(--yuani-muted)' : 'var(--yuani-primary)',
                    fontSize: 12,
                    padding: '8px 4px 16px',
                    outlineOffset: -2,
                  }}
                >
                  <span style={{ height: 1, background: 'var(--yuani-border)', flex: 1 }} />
                  {read ? '最新消息' : '以下是新消息'}
                  <span style={{ height: 1, background: 'var(--yuani-border)', flex: 1 }} />
                </div>
              )}
              <div style={{ display: 'flex', gap: 12, padding: '0 8px 16px 0' }}>
                <Avatar
                  name={name}
                  size={34}
                  tone={name === '黎青' ? 'warning' : name === '苏云' ? 'success' : 'primary'}
                />
                <div style={{ display: 'grid', gap: 6 }}>
                  <span style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13 }}>
                    <strong>{name}</strong>
                    <span style={{ fontSize: 12, color: 'var(--yuani-muted)' }}>{time}</span>
                  </span>
                  <span
                    style={{
                      padding: '8px 12px',
                      borderRadius: '2px 12px 12px 12px',
                      fontSize: 13,
                      background: i >= 5 && !read ? 'var(--yuani-primary-soft)' : 'var(--yuani-canvas)',
                    }}
                  >
                    {text}
                  </span>
                </div>
              </div>
            </div>
          ))}
          <div style={{ padding: '0 60px 20px 0' }}>
            <Button variant="secondary" onClick={() => mark(!read)}>
              <CheckCheck size={16} aria-hidden />
              {read ? '恢复未读' : '全部标为已读'}
            </Button>
          </div>
        </div>
        <BackTop container={box} threshold={86} showProgress={false} />
      </div>
      <Button onClick={jump}>
        <ArrowDown size={16} aria-hidden />
        {read ? '跳至最新' : '跳到未读'}
      </Button>
    </Card>
  )
}
