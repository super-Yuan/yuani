import { useId, useState } from 'react'
import { LockKeyhole, FolderOpen } from 'lucide-react'
import { Card, Result, Button, Descriptions, Radio } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' } as const

export default function AccessResult() {
  const [mode, change] = useState<'locked' | 'apply' | 'sent'>('locked')
  const [access, select] = useState('查看')
  const id = useId()
  return (
    <Card>
      {mode === 'locked' ? (
        <Result
          status="403"
          title="需要访问权限"
          description="「展陈设计」仅对项目成员开放。"
          action={
            <Button onClick={() => change('apply')}>
              <LockKeyhole size={15} aria-hidden />
              申请权限
            </Button>
          }
        />
      ) : mode === 'apply' ? (
        <div style={stack}>
          <div style={row}>
            <FolderOpen size={20} color="var(--yuani-primary)" aria-hidden />
            <strong>展陈设计</strong>
          </div>
          <div role="radiogroup" aria-label="访问范围" style={{ ...stack, gap: 8 }}>
            {['查看', '评论', '编辑'].map((level, i) => (
              <label
                key={level}
                style={{
                  ...row,
                  padding: 12,
                  background: access === level ? 'var(--yuani-primary-soft)' : 'var(--yuani-canvas)',
                  borderRadius: 10,
                  cursor: 'pointer',
                }}
              >
                <Radio name={id} checked={access === level} onChange={() => select(level)} />
                {level}
                <span style={{ color: 'var(--yuani-muted)', fontSize: 13 }}>
                  {['浏览文件', '参与讨论', '修改设计稿'][i]}
                </span>
              </label>
            ))}
          </div>
          <div style={row}>
            <Button variant="secondary" onClick={() => change('locked')}>
              取消
            </Button>
            <Button style={{ flex: 1 }} onClick={() => change('sent')}>
              模拟申请
            </Button>
          </div>
        </div>
      ) : (
        <Result
          status="info"
          title="等待项目负责人确认"
          description="本次申请仅在当前示例中生效。"
          action={
            <Button variant="secondary" onClick={() => change('locked')}>
              撤回申请
            </Button>
          }
        >
          <Descriptions
            columns={1}
            bordered
            items={[
              { label: '文件夹', value: '展陈设计' },
              { label: '申请权限', value: access },
            ]}
          />
        </Result>
      )}
    </Card>
  )
}
