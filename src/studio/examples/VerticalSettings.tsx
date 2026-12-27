import { Card, Tabs } from '../../lib/Primitives.tsx'

export default function VerticalSettings() {
  return (
    <Card>
      <Tabs
        orientation="vertical"
        aria-label="工作区设置"
        items={[
          {
            value: 'team',
            label: '团队成员',
            panel: '8 名成员 · 2 个待处理邀请',
          },
          { value: 'access', label: '角色权限', panel: '管理员、编辑者、访客' },
          {
            value: 'plan',
            label: '订阅方案',
            panel: '仅管理员可见',
            disabled: true,
          },
          { value: 'message', label: '通知偏好', panel: '每周一发送团队摘要' },
        ]}
      />
    </Card>
  )
}
