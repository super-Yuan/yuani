import { useState } from 'react'
import { Mail, MessageCircle, RotateCcw } from 'lucide-react'
import { Button, Card, Tabs } from '../../lib/Primitives.tsx'

function Draft({ initial, channel }: { initial: string; channel: string }) {
  const [text, edit] = useState(initial)
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <label className="yuani-field">
        {channel}正文
        <textarea
          className="yuani-input"
          maxLength={120}
          rows={3}
          style={{ resize: 'vertical', padding: 12, lineHeight: 1.7 }}
          value={text}
          onChange={(event) => edit(event.target.value)}
        />
      </label>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>{text.length} / 120</span>
        <Button variant="secondary" disabled={text === initial} onClick={() => edit(initial)}>
          <RotateCcw size={14} />
          还原文案
        </Button>
      </div>
    </div>
  )
}

export default function DraftTabs() {
  return (
    <Card style={{ display: 'grid', gap: 14 }}>
      <strong style={{ fontSize: 16 }}>活动提醒文案</strong>
      <Tabs
        aria-label="通知渠道"
        items={[
          {
            value: 'email',
            label: (
              <>
                <Mail size={16} />
                邮件
              </>
            ),
            panel: (
              <Draft
                channel="邮件"
                initial="你好，本周五的设计分享会将在 14:00 开始。请提前准备一张你喜欢的作品。"
              />
            ),
          },
          {
            value: 'chat',
            label: (
              <>
                <MessageCircle size={16} />
                站内信
              </>
            ),
            panel: <Draft channel="站内信" initial="周五 14:00，设计分享会见！别忘了带上你的作品。" />,
          },
        ]}
      />
    </Card>
  )
}
