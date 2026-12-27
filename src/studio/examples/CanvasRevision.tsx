import { useState } from 'react'
import { AiCanvas, TextDiff, Input, Button } from '../../lib/Primitives.tsx'
const initial = '目前我们将于周三进行系统维护，预计需要大约 30 分钟。'
export default function CanvasRevision() {
  const [text, edit] = useState(initial)
  const [region, show] = useState<'main' | 'aside' | 'navigation'>('main')
  const [undo, save] = useState('')
  const revise = text.replace(/目前|进行|大约/g, '')
  return (
    <AiCanvas
      title="公告校对"
      mainLabel="原文"
      asideLabel="精简建议"
      activeRegion={region}
      onRegionChange={show}
      main={
        <>
          <Input mode="textarea" aria-label="编辑原文" rows={5} value={text} onChange={edit} />
          <Button disabled={text === revise} onClick={() => show('aside')}>
            核对修改
          </Button>
        </>
      }
      aside={
        revise === text ? (
          <span role="status">已无可精简的词语</span>
        ) : (
          <TextDiff
            before={text}
            after={revise}
            onAccept={(v) => {
              save(text)
              edit(v)
              show('main')
            }}
            onReject={() => show('main')}
          />
        )
      }
      footer={
        <Button
          variant="secondary"
          disabled={!undo}
          onClick={() => {
            edit(undo)
            save('')
            show('main')
          }}
        >
          撤销采纳
        </Button>
      }
    />
  )
}
