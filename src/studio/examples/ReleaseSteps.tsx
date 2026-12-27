import { useEffect, useState } from 'react'
import { BookOpen, RefreshCw } from 'lucide-react'
import { Badge, Button, Card, Steps } from '../../lib/Primitives.tsx'

export default function ReleaseSteps() {
  const [stage, change] = useState<'error' | 'checking' | 'ready' | 'done'>('error')
  const error = stage === 'error'
  const checking = stage === 'checking'
  const complete = stage === 'done'
  useEffect(() => {
    if (!checking) return
    const task = window.setTimeout(() => change('ready'), 900)
    return () => window.clearTimeout(task)
  }, [checking])

  return (
    <Card style={{ display: 'grid', gap: 20 }}>
      <style>{`
        @media(prefers-reduced-motion:no-preference){
          .release-check{animation:release-rotate .9s var(--yuani-ease-out)}
          @keyframes release-rotate{to{rotate:360deg}}
        }
      `}</style>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <BookOpen aria-hidden size={18} color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>帮助中心发布</strong>
        <Badge role="status" tone={error ? 'danger' : complete ? 'success' : 'primary'}>
          {error ? '校验失败' : checking ? '正在校验' : complete ? '预览就绪' : '校验通过'}
        </Badge>
      </div>
      <Steps
        aria-label="发布进度"
        direction="vertical"
        current={complete ? 3 : stage === 'ready' ? 2 : 1}
        status={error ? 'error' : 'process'}
        items={[
          { title: '整理文章', description: '已收录 24 篇帮助文档' },
          {
            title: '检查链接',
            description: error
              ? '《快速入门》中有 1 处失效链接'
              : checking
                ? '已替换旧地址，正在重新检查…'
                : '32 个链接全部可用',
          },
          {
            title: '生成预览',
            description: complete
              ? '已生成本地演示版本 v2.1'
              : stage === 'ready'
                ? '可以生成预览版本'
                : '等待链接校验通过',
          },
        ]}
      />
      <Button
        disabled={checking}
        variant={complete ? 'secondary' : 'primary'}
        onClick={() => change(error ? 'checking' : complete ? 'error' : 'done')}
      >
        {(error || checking || complete) && (
          <RefreshCw className={checking ? 'release-check' : undefined} size={15} aria-hidden />
        )}
        {error ? '修复并重试' : checking ? '重新检查中…' : complete ? '重新演示' : '生成预览'}
      </Button>
    </Card>
  )
}
