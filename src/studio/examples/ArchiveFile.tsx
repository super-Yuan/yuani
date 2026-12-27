import { useRef, useState } from 'react'
import { Archive, CircleCheck, FileText, TriangleAlert, Undo2 } from 'lucide-react'
import { Button, Card } from '../../lib/Primitives.tsx'

export default function ArchiveFile() {
  const [phase, setPhase] = useState<'active' | 'confirm' | 'archived'>('active')
  const confirming = phase === 'confirm'
  const archived = phase === 'archived'
  const action = useRef<HTMLButtonElement>(null)
  function finish(next: 'active' | 'archived') {
    setPhase(next)
    action.current?.focus()
  }

  return (
    <Card
      className="archive-example"
      onKeyDown={(e) => {
        if (confirming && e.key === 'Escape') {
          e.stopPropagation()
          finish('active')
        }
      }}
    >
      <style>{`
        .archive-example { width: 100%; display: grid; gap: var(--yuani-space-5); }
        .archive-example .archive-row { display: flex; align-items: center; gap: var(--yuani-space-3); }
        .archive-example .archive-icon { box-sizing: content-box; padding: 10px; flex: none;
          color: var(--yuani-primary); background: var(--yuani-primary-soft); border-radius: var(--yuani-radius-md); }
        .archive-example small { display: block; margin-top: 3px; font-size: var(--yuani-text-sm); color: var(--yuani-muted); }
        .archive-example [role="status"] { border-top: 1px solid var(--yuani-border);
          padding-top: 16px; line-height: 1.7; min-height: 48px; box-sizing: content-box; }
        .archive-example [role="status"] svg { margin-right: 6px; vertical-align: -3px; }
        @media (prefers-reduced-motion: no-preference) {
          .archive-example [role="status"] div { animation: archive-note var(--yuani-duration-base) var(--yuani-ease-out); }
          @keyframes archive-note { from { opacity: 0; transform: translateY(3px); } }
        }
      `}</style>
      <div className="archive-row">
        <FileText className="archive-icon" size={22} aria-hidden />
        <div>
          <strong style={{ fontSize: 'var(--yuani-text-lg)' }}>用户访谈记录</strong>
          <small>第三期调研 · 1.8 MB</small>
        </div>
      </div>
      <div role="status">
        <div key={phase}>
          {confirming ? (
            <>
              <TriangleAlert size={16} color="var(--yuani-danger-text)" aria-hidden />
              <strong>确认归档这份文件？</strong>
              <br />
              归档后，团队成员将无法继续编辑。
            </>
          ) : archived ? (
            <>
              <CircleCheck size={16} color="var(--yuani-success-text)" aria-hidden />
              <strong>已移入归档库</strong>
              <br />
              撤销后，文件将回到「研究资料」。
            </>
          ) : (
            <>
              保存在「研究资料」
              <br />
              团队成员可共同编辑，归档后仅可查看。
            </>
          )}
        </div>
      </div>
      <div className="archive-row" style={{ justifyContent: 'end', flexWrap: 'wrap' }}>
        {confirming && (
          <Button variant="danger" onClick={() => finish('archived')}>
            确认归档
          </Button>
        )}
        <Button
          ref={action}
          variant={phase === 'active' ? 'danger' : 'secondary'}
          onClick={() => setPhase(phase === 'active' ? 'confirm' : 'active')}
        >
          {archived ? <Undo2 size={16} aria-hidden /> : !confirming && <Archive size={16} aria-hidden />}
          {archived ? '撤销归档' : confirming ? '取消' : '归档文件'}
        </Button>
      </div>
    </Card>
  )
}
