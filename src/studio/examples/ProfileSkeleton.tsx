import { useState } from 'react'
import { UserRound, RefreshCcw } from 'lucide-react'
import { Badge, Button, Card, Skeleton, Switch } from '../../lib/Primitives.tsx'

export default function ProfileSkeleton() {
  const [loading, setLoading] = useState(true)
  const [animated, animate] = useState(true)
  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <UserRound size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>成员资料</strong>
        <Badge tone={loading ? 'neutral' : 'success'}>{loading ? '加载中' : '已加载'}</Badge>
      </div>
      <div aria-busy={loading} style={{ display: 'grid', gap: 18 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '52px minmax(0,1fr)',
            gap: 14,
            alignItems: 'center',
          }}
        >
          <Skeleton variant="circle" width={52} loading={loading} animated={animated}>
            <div
              style={{
                height: 52,
                display: 'grid',
                placeItems: 'center',
                fontSize: 20,
                fontWeight: 600,
                borderRadius: '50%',
                color: 'var(--yuani-primary)',
                background: 'var(--yuani-primary-soft)',
              }}
            >
              林
            </div>
          </Skeleton>
          <Skeleton lines={2} width="82%" loading={loading} animated={animated}>
            <strong style={{ fontSize: 16 }}>林知夏</strong>
            <div style={{ fontSize: 13, marginTop: 4, color: 'var(--yuani-muted)' }}>用户体验设计师</div>
          </Skeleton>
        </div>
        <Skeleton lines={2} height={16} loading={loading} animated={animated}>
          <div style={{ lineHeight: 1.7, color: 'var(--yuani-muted)', fontSize: 13 }}>
            负责设计系统和交互规范，最近在研究如何让复杂表单更易读、更易操作。
          </div>
        </Skeleton>
      </div>
      <div
        style={{
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          borderTop: '1px solid var(--yuani-border)',
          paddingTop: 16,
        }}
      >
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
          <Switch checked={animated} onChange={(e) => animate(e.target.checked)} />
          扫光动效
        </label>
        <Button onClick={() => setLoading(!loading)}>
          <RefreshCcw size={15} aria-hidden />
          {loading ? '显示资料' : '显示骨架'}
        </Button>
      </div>
    </Card>
  )
}
