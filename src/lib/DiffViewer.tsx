import { reducedMotion } from './motion.ts'
import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import { inlineParts, lineDiff, type DiffBlock } from './viewerModel.ts'

type DiffView = 'split' | 'inline'
export type DiffViewerProps = {
  before: string
  after: string
  beforeLabel?: string
  afterLabel?: string
  view?: DiffView
  defaultView?: DiffView
  onViewChange?: (next: DiffView) => void
  collapseUnchanged?: boolean
  contextLines?: number
  maxHeight?: number
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

function diffCell(block: DiffBlock, index: number, part: 'left' | 'right' | 'same') {
  const left = part !== 'right'
  const text = (left ? block.left : block.right)[index]
  if (text === undefined) return <div key={part + index} className="yvk-blank" aria-hidden />
  const kind = !block.change ? 'same' : left ? 'del' : 'add'
  const [start, highlight, end] = inlineParts(
    text,
    block.change ? (left ? block.right : block.left)[index] : undefined,
  )
  return (
    <div key={part + index} className="yvk-line" data-kind={kind}>
      <span className="yvk-number">{(left ? block.startA : block.startB) + index}</span>
      {part === 'same' && <span className="yvk-number">{block.startB + index}</span>}
      <span className="yvk-sign">{kind === 'same' ? ' ' : left ? '−' : '+'}</span>
      <code>
        {start}
        {highlight && <mark>{highlight}</mark>}
        {end || (!text ? '\u00a0' : '')}
      </code>
    </div>
  )
}

export function DiffViewer({
  before,
  after,
  beforeLabel = '修改前',
  afterLabel = '修改后',
  view,
  defaultView = 'split',
  onViewChange,
  collapseUnchanged = true,
  contextLines = 2,
  maxHeight = 380,
  className,
  style,
  'aria-label': label = '文本差异',
}: DiffViewerProps) {
  const diff = useMemo(() => lineDiff(before, after), [before, after])
  const [local, setLocal] = useState(defaultView)
  const [expanded, expand] = useState<Set<number>>(() => new Set())
  const [current, setCurrent] = useState(1)
  const viewport = useRef<HTMLDivElement>(null)
  const split = (view ?? local) === 'split'
  const context = Number.isFinite(contextLines) ? Math.max(0, Math.trunc(contextLines)) : 2
  const active = Math.min(current, diff.changes)
  function changeView(next: DiffView) {
    if (view === undefined) setLocal(next)
    onViewChange?.(next)
  }
  function jump(delta: number) {
    const target = ((active - 1 + delta + diff.changes) % diff.changes) + 1
    setCurrent(target)
    const root = viewport.current!
    const el = root.querySelector<HTMLElement>('[data-change="' + target + '"]')
    if (!el) return
    root.scrollTo({
      top: Math.max(0, el.offsetTop - 24),
      behavior: reducedMotion(root) ? 'auto' : 'smooth',
    })
  }
  function lines(block: DiffBlock, start: number, end: number) {
    if (!split && block.change)
      return [
        ...block.left.map((_, i) => diffCell(block, i, 'left')),
        ...block.right.map((_, i) => diffCell(block, i, 'right')),
      ]
    return Array.from({ length: end - start }, (_, i) => {
      const index = start + i
      return split ? (
        <div key={index} className="yvk-pair">
          {diffCell(block, index, 'left')}
          {diffCell(block, index, 'right')}
        </div>
      ) : (
        diffCell(block, index, 'same')
      )
    })
  }
  function renderBlock(block: DiffBlock, i: number) {
    const size = Math.max(block.left.length, block.right.length)
    const head = i === 0 ? 0 : context
    const tail = i === diff.blocks.length - 1 ? 0 : context
    const folded = size - head - tail
    if (!block.change && diff.changes && collapseUnchanged && folded > 0) {
      const open = expanded.has(i)
      return (
        <div key={i}>
          {lines(block, 0, head)}
          <button
            type="button"
            className="yvk-fold"
            aria-expanded={open}
            onClick={() => {
              const next = new Set(expanded)
              if (!next.delete(i)) next.add(i)
              expand(next)
            }}
          >
            <ChevronsUpDown size={14} aria-hidden />
            {open ? '收起' : '展开'} {folded} 行相同内容
          </button>
          {open && lines(block, head, size - tail)}
          {lines(block, size - tail, size)}
        </div>
      )
    }
    return (
      <div
        key={i}
        data-change={block.change || undefined}
        data-active={(block.change === active && !!active) || undefined}
      >
        {lines(block, 0, size)}
      </div>
    )
  }
  return (
    <div
      className={['yuani-viewer', 'yuani-diff-viewer', className].filter(Boolean).join(' ')}
      style={style}
      role="region"
      aria-label={label}
    >
      {diff.error ? (
        <div className="yvk-empty" role="alert">
          {diff.error}
        </div>
      ) : (
        <>
          <div className="yvk-tools">
            <div className="yvk-modes" role="group" aria-label="对比布局">
              <button type="button" aria-pressed={split} onClick={() => changeView('split')}>
                并排
              </button>
              <button type="button" aria-pressed={!split} onClick={() => changeView('inline')}>
                行内
              </button>
            </div>
            <strong className="yvk-counts">
              <span aria-label={'新增 ' + diff.added + ' 行'}>+{diff.added}</span>
              <span aria-label={'删除 ' + diff.removed + ' 行'}>−{diff.removed}</span>
            </strong>
            {diff.changes ? (
              <div className="yvk-nav">
                <span role="status">
                  {active} / {diff.changes} 处
                </span>
                <button type="button" aria-label="上一处变更" title="上一处变更" onClick={() => jump(-1)}>
                  <ArrowUp size={15} aria-hidden />
                </button>
                <button type="button" aria-label="下一处变更" title="下一处变更" onClick={() => jump(1)}>
                  <ArrowDown size={15} aria-hidden />
                </button>
              </div>
            ) : (
              <span role="status" className="yvk-meta">
                内容相同
              </span>
            )}
          </div>
          <div className="yvk-labels" data-split={split || undefined}>
            <span>{beforeLabel}</span>
            {!split && <span aria-hidden>→</span>}
            <span>{afterLabel}</span>
          </div>
          <div
            className="yvk-diff"
            tabIndex={0}
            role="region"
            aria-label="逐行对比"
            ref={viewport}
            style={{ maxHeight: Math.max(96, maxHeight) }}
          >
            {diff.blocks.length ? (
              diff.blocks.map(renderBlock)
            ) : (
              <div className="yvk-empty">两份文本均为空</div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
