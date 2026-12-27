import { editorTranslator } from './editorLanguage.ts'
import { useYuaniLocale } from './localeContext.ts'
import { CodeXml, Columns2, Eye, SquarePen, type LucideIcon } from 'lucide-react'

const rich = [
  ['edit', '编辑', SquarePen],
  ['source', '源码', CodeXml],
  ['preview', '预览', Eye],
] as const satisfies readonly [RichView, string, LucideIcon][]
const code = [
  ['code', '代码', CodeXml],
  ['split', '分栏', Columns2],
  ['preview', '预览', Eye],
] as const satisfies readonly [CodeView, string, LucideIcon][]
export type RichView = 'edit' | 'source' | 'preview'
export type CodeView = 'code' | 'split' | 'preview'

type ViewProps = { disabled: boolean } & (
  | { kind: 'rich'; view: RichView; change: (view: RichView) => void }
  | { kind: 'code'; view: CodeView; change: (view: CodeView) => void }
)
export function EditorViews(props: ViewProps) {
  const editorText = editorTranslator(useYuaniLocale())
  const modes = props.kind === 'rich' ? rich : code
  return (
    <div
      className="yuani-editor-views"
      role="group"
      aria-label={editorText('切换视图')}
      data-position={modes.findIndex(([id]) => id === props.view)}
    >
      {modes.map(([id, name, Icon]) => (
        <button
          type="button"
          key={id}
          aria-pressed={id === props.view}
          disabled={props.disabled}
          onClick={() => {
            if (props.kind === 'rich') props.change(id as RichView)
            else props.change(id as CodeView)
          }}
        >
          <Icon size={14} aria-hidden />
          {editorText(name)}
        </button>
      ))}
    </div>
  )
}
