import { useState } from 'react'
import { AiWriter, Switch, type WriterTask } from '../../lib/Primitives.tsx'

const frame = {
  width: '100%',
  maxWidth: 570,
  margin: 'auto',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--yuani-space-4)',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--yuani-space-2)',
  flexWrap: 'wrap',
  fontSize: 'var(--yuani-text-sm)',
} as const
const panel = {
  display: 'grid',
  gap: 6,
  padding: 'var(--yuani-space-3)',
  background: 'var(--yuani-canvas)',
  borderRadius: 'var(--yuani-radius-md)',
  color: 'var(--yuani-text)',
  fontSize: 'var(--yuani-text-sm)',
  lineHeight: 1.7,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
} as const

const source = '北区已完成合并发货。南区还需确认两张异常单。晚班请在交接前核对出库数。'
export default function DigestWriter() {
  const [fault, fail] = useState(false)
  const [handover, fill] = useState('')
  async function generate({ mode, text, update, signal }: WriterTask) {
    const items = text.split('。').filter(Boolean)
    const result =
      mode === 'rewrite'
        ? items.map((s) => '• ' + s).join('\n')
        : mode === 'summary'
          ? items[0] + '。' + items[items.length - 1] + '。'
          : text.replace('还需', '仍需').replace('核对出库数', '核对出库数量')
    let position = 0
    await new Promise<void>((resolve, reject) => {
      function cancel() {
        window.clearInterval(timer)
        reject(new Error('已停止'))
      }
      const timer = window.setInterval(() => {
        if (fault) {
          fail(false)
          signal.removeEventListener('abort', cancel)
          cancel()
          return
        }
        position += 3
        update(result.slice(0, position))
        if (position >= result.length) {
          window.clearInterval(timer)
          signal.removeEventListener('abort', cancel)
          resolve()
        }
      }, 120)
      signal.addEventListener('abort', cancel, { once: true })
    })
    return result
  }
  return (
    <div style={frame}>
      <div style={row}>
        <strong style={{ marginRight: 'auto' }}>仓库交接 · 本地模拟</strong>
        <label style={row}>
          <Switch checked={fault} onChange={(e) => fail(e.currentTarget.checked)} />
          模拟一次失败
        </label>
      </div>
      <AiWriter value={source} readOnly defaultMode="rewrite" generate={generate} onApply={fill} />
      <div role="status" style={panel}>
        <strong>晚班交接单</strong>
        {handover || '请核对并采用上方建议。'}
      </div>
    </div>
  )
}
