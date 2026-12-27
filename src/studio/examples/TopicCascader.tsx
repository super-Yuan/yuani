import { useId, useState } from 'react'
import { CircleCheck, Headphones, UserRound } from 'lucide-react'
import { Badge, Button, Card, Select, Input } from '../../lib/Primitives.tsx'

const topics = [
  {
    label: '账号与权限',
    value: 'account',
    children: [
      { label: '无法登录', value: 'login' },
      { label: '申请权限', value: 'request' },
    ],
  },
  {
    label: '设备与网络',
    value: 'device',
    children: [
      { label: '设备维修', value: 'repair' },
      { label: '网络故障', value: 'network' },
    ],
  },
  {
    label: '办公服务',
    value: 'office',
    children: [
      { label: '门禁登记', value: 'access' },
      { label: '访客接待', value: 'visitor' },
    ],
  },
]
const handlers: Record<string, [string, string]> = {
  login: ['账号支持组', '30 分钟'],
  request: ['权限管理员', '2 小时'],
  repair: ['设备维护组', '1 小时'],
  network: ['网络运维组', '15 分钟'],
  access: ['园区服务台', '4 小时'],
  visitor: ['行政支持组', '1 小时'],
}

export default function TopicCascader() {
  const id = useId()
  const [path, select] = useState<string[]>([])
  const [title, edit] = useState('新成员首次登录失败')
  const [sent, submit] = useState(false)
  const handler = handlers[path[1]]
  const row = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <div style={row}>
        <Headphones size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>服务工单</strong>
        <Badge tone={sent ? 'success' : 'neutral'} role="status">
          {sent && <CircleCheck size={14} aria-hidden />}
          {sent ? '已分派' : '草稿'}
        </Badge>
      </div>
      <label className="yuani-field">
        问题摘要
        <Input
          placeholder="简述遇到的问题"
          value={title}
          onChange={(e) => edit(e.target.value)}
          readOnly={sent}
        />
      </label>
      <div className="yuani-field">
        <label htmlFor={id}>问题分类</label>
        <Select
          mode="cascader"
          id={id}
          aria-label="问题分类"
          placeholder="选择服务类别和问题"
          options={topics}
          value={path}
          onChange={select}
          disabled={sent}
          clearable={false}
        />
      </div>
      <div role="status" style={{ ...row, color: 'var(--yuani-muted)', fontSize: 13 }}>
        <UserRound size={16} aria-hidden />
        {handler ? handler[0] + ' · 预计 ' + handler[1] + '内响应' : '选择分类后自动匹配处理人'}
      </div>
      <Button
        disabled={!handler || !title.trim()}
        variant={sent ? 'secondary' : 'primary'}
        onClick={() => submit(!sent)}
      >
        {sent ? '撤回工单' : '提交工单'}
      </Button>
    </Card>
  )
}
