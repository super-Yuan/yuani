import { useId, useState } from 'react'
import { Phone } from 'lucide-react'
import { Badge, Button, Card, Input } from '../../lib/Primitives.tsx'

export default function MaskedPhone() {
  const id = useId()
  const [digits, edit] = useState('')
  const [saved, save] = useState('')
  return (
    <Card>
      <form
        style={{ display: 'grid', gap: 16 }}
        onSubmit={(e) => {
          e.preventDefault()
          save(String(new FormData(e.currentTarget).get('phone')))
        }}
      >
        <div className="yuani-field">
          <div className="yuani-field-heading">
            <label htmlFor={id}>取件手机号</label>
            <Badge tone={digits.length === 11 ? 'success' : 'neutral'}>{digits.length} / 11</Badge>
          </div>
          <Input
            id={id}
            mode="mask"
            mask="### #### ####"
            placeholder="请输入 11 位手机号"
            autoComplete="tel-national"
            required
            name="phone"
            value={digits}
            onChange={edit}
          />
        </div>
        <Button type="submit" icon={<Phone size={16} aria-hidden />} disabled={digits.length !== 11}>
          确认取件号码
        </Button>
        <span role="status" style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
          {saved
            ? '已确认尾号 ' + saved.slice(-4) + '，共 ' + saved.length + ' 位数字'
            : '可粘贴带空格的号码，提交时自动去掉分隔符。'}
        </span>
      </form>
    </Card>
  )
}
