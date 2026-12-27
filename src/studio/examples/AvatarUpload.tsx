import { useEffect, useState } from 'react'
import { RotateCcw, UserRound } from 'lucide-react'
import { Badge, Button, Card, Switch, Upload } from '../../lib/Primitives.tsx'

export default function AvatarUpload() {
  const [file, setFile] = useState<File>()
  const [preview, setPreview] = useState('')
  const [error, setError] = useState(false)
  const [round, setRound] = useState(true)
  const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10 } as const

  useEffect(() => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPreview(String(reader.result))
    reader.onerror = () => setError(true)
    reader.readAsDataURL(file)
    return () => reader.abort()
  }, [file])

  function choose(next?: File) {
    setPreview('')
    setError(false)
    setFile(next)
  }

  return (
    <Card style={{ display: 'grid', gap: 18 }}>
      <style>{`
        .avatar-sample { display: grid; place-items: center; overflow: hidden; flex: none;
          background: var(--yuani-primary-soft); color: var(--yuani-primary); font-weight: 550; }
        .avatar-sample img { width: 100%; height: 100%; object-fit: cover; min-height: 0; min-width: 0; }
        @media (prefers-reduced-motion: no-preference) {
          .avatar-sample { transition: border-radius var(--yuani-duration-slow) var(--yuani-ease-out); }
          .avatar-sample img { animation: avatar-in var(--yuani-duration-slow) var(--yuani-ease-out); }
          @keyframes avatar-in { from { opacity: .2; scale: 1.12 } }
        }
      `}</style>
      <div style={row}>
        <UserRound size={20} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>个人头像</strong>
        <Badge tone="primary">本地预览</Badge>
      </div>
      <div style={{ ...row, justifyContent: 'center', alignItems: 'flex-end', gap: 20 }}>
        {[72, 44, 28].map((size) => (
          <div
            key={size}
            className="avatar-sample"
            style={{ width: size, height: size, borderRadius: round ? '50%' : '22%', fontSize: size * 0.45 }}
          >
            {preview && !error ? (
              <img src={preview} alt={size === 72 ? '头像预览' : ''} onError={() => setError(true)} />
            ) : (
              <span aria-hidden>林</span>
            )}
          </div>
        ))}
      </div>
      <Upload
        accept="image/png,image/jpeg,image/webp"
        maxSize={2 * 1024 * 1024}
        showList={false}
        label={file ? '更换头像' : '选择头像'}
        hint="PNG、JPG、WebP · 不超过 2 MB"
        value={file ? [file] : []}
        onChange={([next]) => choose(next)}
      />
      {error && (
        <span role="alert" style={{ color: 'var(--yuani-danger-text)' }}>
          图片无法打开，请选择其他图片。
        </span>
      )}
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <label style={{ ...row, cursor: 'pointer' }}>
          <Switch checked={round} onChange={(e) => setRound(e.currentTarget.checked)} />
          圆形头像
        </label>
        <Button
          variant="secondary"
          disabled={!file && round}
          onClick={() => {
            choose()
            setRound(true)
          }}
        >
          <RotateCcw size={15} aria-hidden />
          恢复默认
        </Button>
      </div>
    </Card>
  )
}
