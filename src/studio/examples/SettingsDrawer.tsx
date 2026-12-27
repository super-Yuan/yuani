import { useState } from 'react'
import { BookOpen, SlidersHorizontal } from 'lucide-react'
import { Button, Card, Dialog, Switch } from '../../lib/Primitives.tsx'

const options = [
  ['large', '大号文字', '将正文字号调到 18 像素'],
  ['loose', '宽松行距', '加大段落内的行间距'],
  ['warm', '暖色纸张', '使用柔和的浅米色背景'],
] as const

export default function SettingsDrawer() {
  const [open, setOpen] = useState(false)
  const [preferences, save] = useState({ large: false, loose: true, warm: false })
  const [draft, edit] = useState(preferences)
  const row = { display: 'flex', alignItems: 'center', gap: 10 } as const
  const reading = ({ large, loose, warm }: typeof preferences) => ({
    fontSize: large ? 18 : 14,
    lineHeight: loose ? 2 : 1.55,
    padding: 16,
    borderRadius: 10,
    backgroundColor: warm ? '#fff4df' : 'var(--yuani-canvas)',
    color: warm ? '#503e27' : 'var(--yuani-text)',
  })

  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`
      @media (prefers-reduced-motion: no-preference) {
        .reading-preview {transition: background-color .24s, color .24s, font-size .2s, line-height .2s}
      }
    `}</style>
      <div style={row}>
        <BookOpen size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16 }}>沿着河流散步</strong>
      </div>
      <div className="reading-preview" style={reading(preferences)}>
        清晨的雾刚刚散开，阳光落在河面上。沿着石阶往下走，岸边的书店已经亮起了灯。
      </div>
      <div style={{ ...row, justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          {preferences.large ? '18' : '14'} px · {preferences.loose ? '宽松' : '标准'}行距
        </span>
        <Button
          variant="secondary"
          aria-haspopup="dialog"
          onClick={() => {
            edit(preferences)
            setOpen(true)
          }}
        >
          <SlidersHorizontal size={15} aria-hidden />
          阅读设置
        </Button>
      </div>
      <Dialog
        mode="drawer"
        side="bottom"
        open={open}
        onOpenChange={setOpen}
        title="阅读设置"
        description="在下方预览效果，保存后应用到正文。"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              onClick={() => {
                save(draft)
                setOpen(false)
              }}
            >
              保存设置
            </Button>
          </>
        }
      >
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="reading-preview" style={reading(draft)}>
            清晨的雾刚刚散开，阳光落在河面上。
          </div>
          {options.map(([key, label, detail]) => (
            <label key={key} style={{ ...row, justifyContent: 'space-between', cursor: 'pointer' }}>
              <span>
                {label}
                <span style={{ display: 'block', marginTop: 4, fontSize: 13, color: 'var(--yuani-muted)' }}>
                  {detail}
                </span>
              </span>
              <Switch
                aria-label={label}
                checked={draft[key]}
                onChange={(event) => edit({ ...draft, [key]: event.currentTarget.checked })}
              />
            </label>
          ))}
        </div>
      </Dialog>
    </Card>
  )
}
