import { useState, useEffect } from 'react'
import { CompareLayout, Bubble, Button } from '../../lib/Primitives.tsx'
const quick = '先向核心用户开放，观察首日留存与反馈。'
const deep =
  '建议分两周灰度发布，第一周邀请 20 位种子用户完成日常任务。第二周根据反馈优化上手流程，再开放给全部成员。'
export default function CompareStreams() {
  const [offset, step] = useState(0)
  const [running, toggle] = useState(false)
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => step((i) => i + 1), 85)
    return () => window.clearInterval(timer)
  }, [running])
  useEffect(() => {
    if (offset >= deep.length) toggle(false)
  }, [offset])
  function answer(text: string, at: number) {
    return (
      <Bubble
        name={at >= text.length ? '已完成' : running ? '生成中' : '等待生成'}
        content={text.slice(0, at) || '点击开始，对比两种本地流式示例。'}
        status={running && at < text.length ? 'streaming' : 'done'}
      />
    )
  }
  return (
    <CompareLayout
      title="双路生成"
      mainLabel="速答"
      asideLabel="详答"
      main={answer(quick, offset * 2)}
      aside={answer(deep, offset)}
      footer={
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            onClick={() => {
              if (!offset || offset >= deep.length) step(1)
              toggle(!running)
            }}
          >
            {running ? '暂停生成' : offset >= deep.length ? '重新生成' : offset ? '继续生成' : '开始生成'}
          </Button>
          <span>{Number(offset * 2 >= quick.length) + Number(offset >= deep.length)} / 2 路完成</span>
        </div>
      }
    />
  )
}
