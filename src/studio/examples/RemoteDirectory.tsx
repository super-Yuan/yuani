import { useId, useState } from 'react'
import { UserRound } from 'lucide-react'
import { Card, Select } from '../../lib/Primitives.tsx'

const team = [
  { value: 'lin', label: '林沐', description: '产品设计' },
  { value: 'zhou', label: '周晴', description: '插画设计' },
  { value: 'xu', label: '许舟', description: '文案编辑' },
  { value: 'chen', label: '陈雨', description: '内容策划' },
]

// 模拟一个接受 AbortSignal 的通讯录接口。
function findPeople(query: string, signal: AbortSignal) {
  return new Promise<typeof team>((resolve, reject) => {
    const timer = setTimeout(() => {
      const key = query.toLowerCase().trim()
      resolve(team.filter((person) => Object.values(person).some((field) => field.includes(key))))
    }, 420)
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(signal.reason)
      },
      { once: true },
    )
  })
}

export default function RemoteDirectory() {
  const id = useId()
  const [owner, assign] = useState('')
  const person = team.find((item) => item.value === owner)
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div className="yuani-field">
        <label htmlFor={id}>海报评审人</label>
        <Select
          id={id}
          mode="search"
          loadOptions={findPeople}
          value={owner}
          onChange={assign}
          placeholder="按姓名或岗位搜索"
        />
      </div>
      <div
        role="status"
        style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--yuani-muted)' }}
      >
        <UserRound aria-hidden size={16} />
        {person ? person.label + ' · ' + person.description : '试试输入「设计」或「lin」'}
      </div>
    </Card>
  )
}
