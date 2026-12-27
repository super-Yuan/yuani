import { useEffect, useState } from 'react'
import { Card, Badge, Artifact, Button } from '../../lib/Primitives.tsx'
const lines = [
  '## 上线清单',
  '- 准备灰度环境',
  '- 校验公开字段',
  '- 进行键盘与窄屏测试',
  '- 确认回退方案',
  '**清单已完成**',
]
export default function ArtifactStream() {
  const [count, setCount] = useState(0)
  const [active, run] = useState(false)
  useEffect(() => {
    if (!active) return
    if (count >= lines.length) {
      run(false)
      return
    }
    const timer = window.setTimeout(() => setCount(count + 1), 650)
    return () => window.clearTimeout(timer)
  }, [count, active])
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Badge>本地模拟分段输出</Badge>
        <Button
          onClick={() => {
            if (count === lines.length) setCount(0)
            run(!active)
          }}
        >
          {active ? '暂停' : count === lines.length ? '重新生成' : count ? '继续' : '开始生成'}
        </Button>
      </div>
      <Artifact
        streaming={active || (count > 0 && count < lines.length)}
        versions={
          active || count
            ? [
                {
                  id: 'draft',
                  title: '上线清单',
                  format: 'markdown',
                  note: '已收 ' + count + ' / ' + lines.length + ' 段',
                  content: lines.slice(0, count).join('\n\n'),
                },
              ]
            : []
        }
      />
    </Card>
  )
}
