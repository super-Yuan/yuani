import { useState } from 'react'
import { NotebookPen, Save, Pencil } from 'lucide-react'
import { Form, FormField, Input, Badge, Avatar, Card, Button } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

const initial = { pen: '秋禾', intro: '观察树与光，也收集散落在街角的小故事。' }
export default function ProfileForm() {
  const [profile, save] = useState(initial)
  const [draft, change] = useState(profile)
  const [editing, edit] = useState(true)
  return (
    <Card style={stack}>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .author-preview{transition:background var(--yuani-duration-slow) var(--yuani-ease-out)}
 .author-preview .yuani-avatar{animation:author-reveal .42s var(--yuani-ease-out)}
 .author-editing {animation:author-enter .32s var(--yuani-ease-out)}
 @keyframes author-reveal{from{opacity:.1;transform:translateY(3px) scale(.8)}65%{transform:scale(1.05)}}
 @keyframes author-enter {from{opacity:0;transform:translateY(5px)}}
 }`}</style>
      <div style={row}>
        <NotebookPen aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>作者资料</strong>
        <Badge role="status" tone={editing ? 'primary' : 'success'}>
          {editing ? '实时预览' : '本页已保存'}
        </Badge>
      </div>
      <div
        className="author-preview"
        style={{
          display: 'grid',
          gridTemplateColumns: 'auto minmax(0,1fr)',
          gap: 14,
          borderRadius: 12,
          background: editing ? 'var(--yuani-canvas)' : 'var(--yuani-success-soft)',
          padding: 16,
        }}
      >
        <Avatar
          key={Array.from(draft.pen.trim())[0]}
          name={draft.pen}
          tone={editing ? 'primary' : 'success'}
          size={44}
        />
        <div style={{ ...stack, gap: 6, overflowWrap: 'anywhere' }}>
          <strong style={{ fontSize: 16 }}>{draft.pen.trim() || '待填写笔名'}</strong>
          <span style={{ lineHeight: 1.7, color: 'var(--yuani-muted)', whiteSpace: 'pre-wrap' }}>
            {draft.intro.trim() || '还没有个人简介。'}
          </span>
        </div>
      </div>
      {editing ? (
        <Form
          className="author-editing"
          aria-label="作者资料"
          layout="horizontal"
          onReset={() => change(profile)}
          validate={(data) => ({
            pen: String(data.get('pen')).trim().length < 2 ? '笔名至少需要两个字符。' : undefined,
          })}
          onFinish={(data) => {
            const next = { pen: String(data.get('pen')).trim(), intro: String(data.get('intro')).trim() }
            save(next)
            change(next)
            edit(false)
          }}
        >
          <FormField name="pen" label="笔名" required hint="输入 2 至 12 个字符。">
            <Input
              maxLength={12}
              value={draft.pen}
              onChange={(e) => change({ ...draft, pen: e.currentTarget.value })}
            />
          </FormField>
          <FormField name="intro" label="个人简介">
            <Input
              mode="textarea"
              rows={2}
              autoSize
              maxRows={5}
              maxLength={64}
              showCount
              value={draft.intro}
              placeholder="写下你关注的话题"
              onChange={(intro) => change({ ...draft, intro })}
            />
          </FormField>
          <div style={row}>
            <Button variant="secondary" type="reset">
              还原
            </Button>
            <Button type="submit" style={{ flex: '1 0 auto' }}>
              <Save aria-hidden size={15} />
              保存资料
            </Button>
          </div>
        </Form>
      ) : (
        <Button variant="secondary" className="author-editing" onClick={() => edit(true)}>
          <Pencil aria-hidden size={15} />
          继续编辑
        </Button>
      )}
    </Card>
  )
}
