import { useState } from 'react'
import { UserRound, Shuffle } from 'lucide-react'
import { Avatar, Button, Card, Input, Switch } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }

function illustration(n: number) {
  const [sky, skin, hair, shirt] = [
    ['#c9e7ff', '#f7c594', '#282645', '#305de6'],
    ['#fde0d0', '#a96344', '#472532', '#eb6440'],
    ['#c5ebdf', '#f8d1af', '#362c39', '#08866d'],
  ][n]
  const style = [
    'M19 49V33Q17 16 36 14Q62-4 78 22Q86 33 80 51L72 34Q50 42 32 29L25 54Z',
    'M24 54Q4 42 19 31Q11 19 29 16Q37 0 49 10Q64-1 76 14Q94 20 86 32Q98 45 75 56L73 34Q54 26 25 36Z',
    'M20 63Q8 16 47 12Q90 7 82 68L72 68L73 42Q50 43 32 27L26 66Z',
  ][n]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${sky}"/><path fill="${shirt}" d="M6 100Q11 74 50 74T94 100"/><path fill="${skin}" d="M40 65V79Q50 89 60 79V65Z"/><rect x="23" y="15" width="54" height="58" rx="26" fill="${skin}"/><path fill="${hair}" d="${style}"/><path fill="none" stroke="#322636" stroke-linecap="round" stroke-width="3.5" d="M38 45v3m24-3v3"/><path fill="none" stroke="#6f3332" stroke-width="2.5" stroke-linecap="round" d="M44 58q6 6 12 0"/><circle fill="#fc7b72" opacity=".45" cx="32" cy="54" r="5"/><circle fill="#fc7b72" opacity=".45" cx="68" cy="54" r="5"/></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
const portraits = [0, 1, 2].map(illustration)
export default function ProfileAvatar() {
  const [name, edit] = useState('林知夏')
  const [index, choose] = useState(0)
  const [square, set] = useState(false)
  return (
    <Card style={stack}>
      <div style={row}>
        <UserRound size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16 }}>个人名片</strong>
      </div>
      <div style={{ ...row, gap: 16, padding: 16, borderRadius: 12, background: 'var(--yuani-canvas)' }}>
        <Avatar size={68} name={name} src={portraits[index]} shape={square ? 'square' : 'circle'} />
        <div style={{ overflowWrap: 'anywhere' }}>
          <strong style={{ fontSize: 16 }}>{name.trim() || '未填写姓名'}</strong>
          <div style={{ fontSize: 13, marginTop: 4, color: 'var(--yuani-muted)' }}>
            {index < 3 ? '插画头像' : '姓名缩写'}
          </div>
        </div>
      </div>
      <label className="yuani-field">
        显示名称
        <Input
          value={name}
          maxLength={24}
          placeholder="输入姓名"
          onChange={(e) => edit(e.currentTarget.value)}
        />
      </label>
      <div style={row}>
        <label style={{ ...row, marginRight: 'auto', cursor: 'pointer' }}>
          <Switch checked={square} onChange={(e) => set(e.target.checked)} />
          方形
        </label>
        <Button variant="secondary" onClick={() => choose(index < 3 ? 3 : 0)}>
          {index < 3 ? '用缩写' : '用插画'}
        </Button>
        <Button onClick={() => choose((index + 1) % 3)}>
          <Shuffle size={15} aria-hidden />
          换一张
        </Button>
      </div>
    </Card>
  )
}
