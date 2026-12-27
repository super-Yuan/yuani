import { useState } from 'react'
import { Link2, CircleCheck, Search } from 'lucide-react'
import { Form, FormField, Input, Button, Badge, Card } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const panel = {
  ...stack,
  padding: 16,
  gap: 8,
  background: 'var(--yuani-canvas)',
  borderRadius: 12,
  overflowWrap: 'anywhere',
} as const

const taken = ['gallery', 'studio', 'print']
async function available(data: FormData, signal: AbortSignal) {
  // 演示用本地延迟，接入接口时可直接把 signal 传给 fetch。
  await new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, 950)
    signal.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer)
        resolve()
      },
      { once: true },
    )
  })
  const requested = String(data.get('handle'))
  return {
    handle: taken.includes(requested) ? '这个短地址已被使用，试试 ' + requested + '-01。' : undefined,
  }
}

export default function HandleForm() {
  const [handle, change] = useState('studio')
  const [ok, setOk] = useState(false)
  return (
    <Card style={stack}>
      <style>{`@media (prefers-reduced-motion:no-preference){
      .handle-preview{transition:background var(--yuani-duration-base)}
      .handle-preview [role=status]{animation:handle-check .35s var(--yuani-ease-out)}
      @keyframes handle-check{from{opacity:0;scale:.85}}
    }`}</style>
      <div style={row}>
        <Link2 size={20} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>作品集短地址</strong>
        <Badge tone="neutral">模拟查重</Badge>
      </div>
      <div
        className="handle-preview"
        style={{ ...panel, background: ok ? 'var(--yuani-success-soft)' : 'var(--yuani-canvas)' }}
      >
        <span style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>地址预览</span>
        <strong style={{ fontSize: 18 }}>
          folio.example/<span style={{ color: 'var(--yuani-primary)' }}>{handle || '…'}</span>
        </strong>
        {ok && (
          <span role="status" style={{ ...row, color: 'var(--yuani-success-text)' }}>
            <CircleCheck size={16} aria-hidden />
            这个地址可以使用
          </span>
        )}
      </div>
      <Form
        aria-label="检查作品集地址"
        validateAsync={available}
        onValuesChange={(_, data) => {
          change(String(data.get('handle')))
          setOk(false)
        }}
        onFinish={() => setOk(true)}
      >
        <FormField
          name="handle"
          label="短地址"
          hint="试试 studio 或 gallery，这两个地址已被占用。"
          required
        >
          <Input
            defaultValue="studio"
            maxLength={22}
            spellCheck={false}
            pattern="[a-z][a-z0-9\-]{2,21}"
            title="用小写字母开头，填写 3 至 22 位小写字母、数字或短横线。"
          />
        </FormField>
        <div style={row}>
          <Button type="reset" variant="secondary">
            重置
          </Button>
          <Button type="submit" style={{ flex: '1 0 auto' }}>
            <Search aria-hidden size={15} />
            检查可用性
          </Button>
        </div>
      </Form>
    </Card>
  )
}
