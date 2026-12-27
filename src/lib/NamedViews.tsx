import { useState } from 'react'
import { useYuaniLocale } from './localeContext.ts'
import { BookmarkPlus, Trash2, Save, X, RotateCcw } from 'lucide-react'
import { PlainButton as Button, PlainInput as Input } from './Elements.tsx'
import { SingleSelect as Select } from './Select.tsx'

type Entry<T> = { name: string; value: T }
export type ViewManager<T> =
  | boolean
  | {
      views?: readonly Entry<T>[]
      defaultViews?: readonly Entry<T>[]
      onChange?: (next: Entry<T>[]) => void
    }

// Hosts can persist these snapshots explicitly. The default never writes private filters to storage.
export function NamedViews<T>({
  manager,
  read,
  apply,
  reset,
  disabled,
}: {
  manager: ViewManager<T>
  read: () => T
  apply: (value: T) => void
  reset: () => void
  disabled?: boolean
}) {
  const { t } = useYuaniLocale()
  const config = typeof manager === 'object' ? manager : {}
  const [local, store] = useState<readonly Entry<T>[]>(config.defaultViews ?? [])
  const views = config.views ?? local
  const [name, choose] = useState('')
  const [draft, write] = useState('')
  const [action, open] = useState<'save' | 'delete'>()
  const [error, report] = useState('')
  const selected = views.find((item) => item.name === name)
  const nextName = draft.trim()
  const exists = views.some((item) => item.name === nextName)
  function commit(next: Entry<T>[], label: string) {
    if (config.views === undefined) store(next)
    config.onChange?.(next)
    choose(label)
    open(undefined)
  }
  function attempt(fn: () => void) {
    report('')
    try {
      fn()
    } catch (e) {
      report(e instanceof Error ? e.message : t('请检查当前视图'))
    }
  }
  function save() {
    if (!nextName || disabled) return
    attempt(() => {
      const entry = { name: nextName, value: read() }
      commit(
        exists ? views.map((item) => (item.name === nextName ? entry : item)) : [...views, entry],
        nextName,
      )
    })
  }
  const icon = { minHeight: 34, padding: '6px 9px', fontSize: 13 }
  return (
    <div
      role="group"
      aria-label={t('命名视图')}
      style={{
        display: 'flex',
        gap: 6,
        alignItems: 'center',
        minWidth: 0,
        maxWidth: '100%',
        flexWrap: 'wrap',
      }}
    >
      {!action ? (
        <>
          <div style={{ width: 144, maxWidth: '100%', minWidth: 0 }}>
            <Select
              aria-label={t('切换视图')}
              disabled={disabled}
              value={selected?.name ?? ''}
              onChange={(e) => {
                const label = e.currentTarget.value
                attempt(() => {
                  const entry = views.find((item) => item.name === label)
                  if (entry) apply(entry.value)
                  else reset()
                  choose(label)
                })
              }}
            >
              <option value="">{t('默认视图')}</option>
              {views.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </Select>
          </div>
          <Button
            variant="secondary"
            disabled={disabled}
            style={icon}
            onClick={() => {
              report('')
              write('')
              open('save')
            }}
          >
            <BookmarkPlus size={15} aria-hidden />
            {t('保存视图')}
          </Button>
          <Button
            variant="secondary"
            disabled={disabled}
            aria-label={t('恢复当前视图')}
            title={t('恢复当前视图')}
            style={icon}
            onClick={() => attempt(() => (selected ? apply(selected.value) : reset()))}
          >
            <RotateCcw size={15} aria-hidden />
          </Button>
          {selected && (
            <Button
              variant="secondary"
              disabled={disabled}
              aria-label={t('删除视图')}
              title={t('删除视图')}
              style={icon}
              onClick={() => {
                report('')
                open('delete')
              }}
            >
              <Trash2 size={15} aria-hidden />
            </Button>
          )}
        </>
      ) : (
        <>
          {action === 'save' ? (
            <>
              <Input
                autoFocus
                aria-label={t('视图名称')}
                value={draft}
                disabled={disabled}
                style={{ width: 168, maxWidth: '100%', minWidth: 0 }}
                maxLength={40}
                placeholder={t('输入视图名称')}
                onChange={(e) => write(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.nativeEvent.isComposing) return
                  if (e.key === 'Escape') {
                    e.preventDefault()
                    open(undefined)
                    report('')
                  }
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    if (!exists) save()
                  }
                }}
              />
              <Button style={icon} disabled={disabled || !nextName} onClick={save}>
                <Save size={15} aria-hidden />
                {exists ? t('覆盖同名视图') : t('保存')}
              </Button>
            </>
          ) : (
            <>
              <span style={{ overflowWrap: 'anywhere' }}>{t('删除「{name}」？', { name })}</span>
              <Button
                style={icon}
                disabled={disabled || !selected}
                onClick={() =>
                  commit(
                    views.filter((item) => item.name !== name),
                    '',
                  )
                }
              >
                {t('确认删除')}
              </Button>
            </>
          )}
          <Button
            style={icon}
            variant="secondary"
            aria-label={t('取消')}
            onClick={() => {
              report('')
              open(undefined)
            }}
          >
            <X size={15} aria-hidden />
          </Button>
        </>
      )}
      {error && (
        <span role="alert" style={{ color: 'var(--yuani-danger-text)', fontSize: 13 }}>
          {error}
        </span>
      )}
    </div>
  )
}
