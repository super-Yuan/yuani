import { useState } from 'react'
import { AiWorkspace, Badge, Button, Input } from '../../lib/Primitives.tsx'
export default function WorkspaceMemory() {
  const [mount, reset] = useState(0)
  const [summary, update] = useState('拖动分隔线或收起资料，再重新打开工作区。')
  const [channel, choose] = useState('周刊')
  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <AiWorkspace
        key={mount}
        title="内容工作室"
        navigationLabel="渠道"
        mainLabel="草稿"
        asideLabel="资料"
        storageKey="example-editor-v1"
        onLayoutChange={(p) =>
          update('已记住布局 · ' + (p.collapsed.length ? '收起 ' + p.collapsed.length + ' 栏' : '全部展开'))
        }
        navigation={
          <>
            {['周刊', '播客', '视频'].map((s) => (
              <Button key={s} variant={s === channel ? 'primary' : 'secondary'} onClick={() => choose(s)}>
                {s}
              </Button>
            ))}
          </>
        }
        main={
          <>
            <Badge>{channel}</Badge>
            <strong>春季户外选题</strong>
            <Input mode="textarea" aria-label="素材备注" placeholder="暂存灵感，重新打开后清空" />
          </>
        }
        aside={
          <>
            <strong>{channel}素材清单</strong>
            <span>
              {channel === '周刊' ? '图文素材 4 份' : channel === '播客' ? '音频素材 2 段' : '原片素材 6 段'}
            </span>
          </>
        }
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={() => reset(mount + 1)}>
          重新打开工作区
        </Button>
        <small role="status">{summary}</small>
      </div>
    </div>
  )
}
