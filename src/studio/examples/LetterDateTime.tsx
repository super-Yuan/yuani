import { useId, useState } from 'react'
import { Mail, LockKeyhole, PencilLine, RotateCcw } from 'lucide-react'
import { Button, Card, DatePicker, Input, Typography } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const

export default function LetterDateTime() {
  const id = useId()
  const [letter, seal] = useState<{ note: string; when: string }>()
  const [error, warn] = useState('')
  return (
    <Card>
      <style>{`
 @media(prefers-reduced-motion:no-preference){
 .letter-fold{transform-origin:center top;animation:letter-close .54s var(--yuani-ease-out)}
 .letter-preview{animation:letter-drop .4s var(--yuani-ease-out)}
 @keyframes letter-close{from{transform:perspective(320px) rotateX(-110deg)}}
 @keyframes letter-drop{from{opacity:.1;translate:0 -6px}}
 }`}</style>
      <form
        style={stack}
        onReset={() => {
          seal(undefined)
          warn('')
        }}
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const when = String(data.get('when') ?? ''),
            note = String(data.get('note') ?? '').trim()
          if (!when || !note) {
            warn(!when ? '请先选择拆信时间。' : '给未来的自己写一句话吧。')
            document.getElementById(!when ? id : id + '-note')?.focus()
            return
          }
          warn('')
          seal({ note, when })
        }}
      >
        <div style={row}>
          <Mail aria-hidden size={18} color="var(--yuani-primary)" />
          <strong style={{ fontSize: 16, marginRight: 'auto' }}>寄往未来</strong>
          <Button type="reset" variant="secondary">
            <RotateCcw size={14} aria-hidden />
            重置
          </Button>
        </div>
        <div hidden={!!letter}>
          <div style={stack}>
            <div className="yuani-field">
              <label htmlFor={id + '-note'}>给未来的话</label>
              <Input
                mode="textarea"
                aria-label="给未来的话"
                name="note"
                rows={3}
                maxLength={100}
                showCount
                id={id + '-note'}
                onChange={() => warn('')}
                defaultValue="那条想走的山路，你走到尽头了吗？"
              />
            </div>
            <div className="yuani-field">
              <label htmlFor={id}>拆信时间</label>
              <DatePicker
                type="datetime"
                id={id}
                aria-label="拆信时间"
                name="when"
                defaultValue="2028-01-01T09:00"
                min="2027-01-01T00:00"
                minuteStep={10}
                onChange={() => warn('')}
              />
            </div>
            {error && (
              <Typography role="alert" tone="danger" variant="caption">
                {error}
              </Typography>
            )}
            <Button type="submit">
              <LockKeyhole size={15} aria-hidden />
              封存信件
            </Button>
          </div>
        </div>
        {letter && (
          <>
            <div className="letter-preview" role="status" style={{ ...stack, gap: 12 }}>
              <div
                style={{
                  padding: '60px 20px 20px',
                  textAlign: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 12,
                  background: '#fff1dd',
                  color: '#753d29',
                }}
              >
                <svg
                  className="letter-fold"
                  width="100%"
                  height="54"
                  viewBox="0 0 360 54"
                  preserveAspectRatio="none"
                  aria-hidden
                  style={{ position: 'absolute', inset: 0 }}
                >
                  <path fill="#edc293" d="M0 0H360L180 50Z" />
                  <path fill="#f8d8af" d="M0 0H360L180 46Z" />
                </svg>
                <LockKeyhole
                  size={19}
                  aria-hidden
                  style={{
                    position: 'absolute',
                    inset: '21px auto auto 50%',
                    translate: '-50% 0',
                    borderRadius: 20,
                    padding: 9,
                    background: '#a84335',
                    color: '#fff',
                  }}
                />
                <strong>信件已封存</strong>
                <p style={{ fontSize: 13, margin: '10px 0 0' }}>{letter.when.replace('T', ' ')} 拆信</p>
              </div>
              <Typography variant="caption" tone="muted">
                共 {Array.from(letter.note).length} 字，内容仅保留在当前示例。
              </Typography>
            </div>
            <Button variant="secondary" onClick={() => seal(undefined)}>
              <PencilLine size={15} aria-hidden />
              修改信件
            </Button>
          </>
        )}
        <Typography tone="muted" variant="caption">
          仅演示定时拆信，不会实际寄出。
        </Typography>
      </form>
    </Card>
  )
}
