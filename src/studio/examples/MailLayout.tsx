import { useState } from 'react'
import { Inbox, MailOpen, Mail, ChevronRight } from 'lucide-react'
import { Layout, Button, Badge, Typography } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const letters = [
  ['林夕', '今天 09:30', '灯塔放映会', '周六晚在灯塔下放一场露天电影。记得带上野餐垫，座位给你留好了。'],
  ['南青', '昨天 17:20', '海浪的声音', '上一回去码头录下的声音已经剪好了，下次换你挑一段配乐吧。'],
  ['小禾', '周三 10:15', '花店的约定', '小店的第一批向日葵开花了。下班后要不要过来喝杯柠檬茶？'],
]
export default function MailLayout() {
  const [index, select] = useState(0)
  const [read, update] = useState([false, false, true])
  const [sender, time, subject, body] = letters[index]
  const count = read.filter((done) => !done).length
  return (
    <Layout
      collapsible
      sidebarWidth={108}
      sidebarLabel="写信人"
      header={
        <div style={row}>
          <Inbox size={18} aria-hidden color="var(--yuani-primary)" />
          <strong style={{ marginRight: 'auto' }}>收件箱</strong>
          <Badge role="status" tone={count ? 'primary' : 'success'}>
            {count ? count + ' 封未读' : '全部已读'}
          </Badge>
        </div>
      }
      sidebar={
        <div style={{ ...stack, gap: 10 }}>
          {letters.map(([name], i) => (
            <Button
              key={name}
              aria-pressed={index === i}
              variant={index === i ? 'primary' : 'secondary'}
              onClick={() => select(i)}
              style={{ paddingInline: 4 }}
            >
              <span
                aria-hidden
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: read[i] ? 'transparent' : index === i ? 'currentColor' : 'var(--yuani-primary)',
                }}
              />
              {name}
            </Button>
          ))}
        </div>
      }
      footer={
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <Button variant="secondary" onClick={() => select((index + 1) % letters.length)}>
            下一封
            <ChevronRight size={15} aria-hidden />
          </Button>
          <Button onClick={() => update(read.map((v, i) => (i === index ? !v : v)))}>
            {read[index] ? <Mail aria-hidden size={15} /> : <MailOpen aria-hidden size={15} />}
            {read[index] ? '标为未读' : '标为已读'}
          </Button>
        </div>
      }
    >
      <style>{`@media(prefers-reduced-motion:no-preference){.letter-layout-message{animation:letter-slide .36s var(--yuani-ease-out)}@keyframes letter-slide{from{opacity:0;translate:6px 0}}}`}</style>
      <div key={sender} className="letter-layout-message" style={{ ...stack, gap: 12, minHeight: 176 }}>
        <div style={{ ...row, justifyContent: 'space-between', gap: 6 }}>
          <Typography variant="caption" strong tone="primary">
            来自{sender}
          </Typography>
          <Typography variant="caption" tone="muted">
            {time}
          </Typography>
        </div>
        <Typography variant="subtitle">{subject}</Typography>
        <Typography style={{ alignSelf: 'start' }}>{body}</Typography>
      </div>
    </Layout>
  )
}
