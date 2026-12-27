import { useRef, useState } from 'react'
import { LifeBuoy, Search } from 'lucide-react'
import { Badge, Button, Card, Collapse, Input } from '../../lib/Primitives.tsx'

const questions = [
  {
    value: 'invite',
    title: '怎样邀请新成员？',
    answer: '在项目右上角点「邀请」，输入同事的邮箱。选好编辑或只读权限，再发送邀请。',
  },
  {
    value: 'share',
    title: '可以临时分享文档吗？',
    answer: '打开「分享」，将链接有效期设为 24 小时。到期后，访客需要重新申请访问。',
  },
  {
    value: 'restore',
    title: '误删的文件如何找回？',
    answer: '在「回收站」中找到文件，点「还原」即可放回原来的目录。回收站会保留文件 30 天。',
  },
  {
    value: 'alerts',
    title: '如何关闭邮件提醒？',
    answer: '打开「个人设置」里的「通知偏好」，关闭邮件摘要。站内提及和评论仍会正常提醒。',
  },
]

export default function HelpCollapse() {
  const [query, search] = useState('')
  const field = useRef<HTMLInputElement>(null)
  const term = query.trim()
  const matches = questions.filter(({ title, answer }) => (title + answer).includes(term))
  const [first] = matches
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <LifeBuoy size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>协作常见问题</strong>
        <Badge role="status" tone="primary">
          {matches.length} 个问题
        </Badge>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <label style={{ position: 'relative', flex: 1, minWidth: 0 }}>
          <Search
            size={16}
            color="var(--yuani-muted)"
            aria-hidden
            style={{ position: 'absolute', top: '50%', left: 12, translate: '0 -50%' }}
          />
          <Input
            ref={field}
            aria-label="查找问题"
            placeholder="搜索问题和答案"
            value={query}
            style={{ paddingLeft: 36 }}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        {query && (
          <Button
            variant="secondary"
            onClick={() => {
              search('')
              field.current?.focus()
            }}
          >
            清空
          </Button>
        )}
      </div>
      {first ? (
        <Collapse
          key={term}
          accordion
          aria-label="协作指南"
          defaultValue={[first.value]}
          items={matches.map(({ value, title, answer }) => ({
            value,
            title,
            content: <div style={{ color: 'var(--yuani-muted)', lineHeight: 1.8 }}>{answer}</div>,
          }))}
        />
      ) : (
        <div
          style={{ background: 'var(--yuani-canvas)', borderRadius: 10, textAlign: 'center', padding: 20 }}
        >
          <strong>没有找到相关问题</strong>
          <div style={{ marginTop: 6, fontSize: 13, color: 'var(--yuani-muted)' }}>
            试试「邀请」或「文件」
          </div>
        </div>
      )}
    </Card>
  )
}
