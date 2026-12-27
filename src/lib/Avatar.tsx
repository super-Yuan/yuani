import { useState, type ComponentPropsWithRef, type Key } from 'react'
import { UserRound, ChevronLeft } from 'lucide-react'

const presence = { online: '在线', away: '离开', busy: '忙碌', offline: '离线' }
type SingleAvatarProps = Omit<ComponentPropsWithRef<'span'>, 'role'> & {
  mode?: 'single'
  name?: string
  src?: string
  size?: number
  shape?: 'circle' | 'square'
  tone?: 'primary' | 'success' | 'warning' | 'neutral' | 'info'
  status?: keyof typeof presence
}
export type AvatarProps = SingleAvatarProps | ({ mode: 'group' } & AvatarGroupProps)

const diameter = (size: number) => (Number.isFinite(size) ? Math.min(256, Math.max(16, size)) : 40)
const segments = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : undefined
function initials(name: string) {
  const words = name.trim().split(/\s+/)
  const first = (s: string) =>
    segments?.segment(s).containing(0)?.segment ?? s[Symbol.iterator]().next().value ?? ''
  return (first(words[0]) + (words.length > 1 ? first(words[words.length - 1]) : '')).toUpperCase()
}

function Portrait({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? null : (
    <img
      alt=""
      src={src}
      draggable={false}
      onError={() => setFailed(true)}
      onLoad={(e) => (e.currentTarget.dataset.ready = 'true')}
    />
  )
}
export function Avatar(options: AvatarProps) {
  if (options.mode === 'group') {
    const { mode, ...props } = options
    return <AvatarGroup {...props} />
  }
  const {
    mode,
    name = '',
    src,
    size = 40,
    tone = 'primary',
    status,
    shape = 'circle',
    className,
    style,
    children,
    'aria-label': label,
    ...props
  } = options
  const d = diameter(size)
  const text = initials(name)
  return (
    <span
      {...props}
      className={['yuani-avatar', className].filter(Boolean).join(' ')}
      role="img"
      aria-label={label ?? (name.trim() || '头像') + (status ? '，' + presence[status] : '')}
      data-shape={shape}
      data-tone={tone}
      style={{
        width: d,
        height: d,
        fontSize: Math.round(d * (text.length > 1 ? 0.36 : 0.41)),
        ...style,
      }}
    >
      <span className="yuani-avatar-face" aria-hidden>
        {children ?? (text || <UserRound size="55%" />)}
        {src && <Portrait key={src} src={src} />}
      </span>
      {status && <span className="yuani-avatar-state" data-status={status} aria-hidden />}
    </span>
  )
}

type AvatarItem = SingleAvatarProps & {
  key?: Key
  buttonProps?: Omit<ComponentPropsWithRef<'button'>, 'children' | 'type'>
}

export type AvatarGroupProps = Omit<ComponentPropsWithRef<'span'>, 'children' | 'role'> & {
  items: readonly AvatarItem[]
  maxCount?: number
  size?: number
}
export function AvatarGroup({
  items,
  maxCount = 3,
  size = 36,
  className,
  'aria-label': label,
  ...props
}: AvatarGroupProps) {
  const [expanded, setExpanded] = useState(false)
  const limit = Number.isFinite(maxCount) ? Math.max(1, Math.floor(maxCount)) : 3
  const d = diameter(size)
  const more = items.length > limit
  return (
    <span
      {...props}
      role="group"
      aria-label={label ?? '成员头像'}
      className={['yuani-avatar-group', className].filter(Boolean).join(' ')}
    >
      {items.slice(0, expanded ? items.length : limit).map(({ key, buttonProps, ...item }, i) =>
        buttonProps ? (
          <button key={key ?? i} {...buttonProps} type="button">
            <Avatar {...item} size={d} />
          </button>
        ) : (
          <Avatar key={key ?? i} {...item} size={d} />
        ),
      )}
      {more && (
        <button
          type="button"
          style={{ width: d, height: d, fontSize: Math.max(10, Math.min(16, d * 0.34)) }}
          aria-label={expanded ? '收起成员' : '展开其余 ' + (items.length - limit) + ' 位成员'}
          aria-expanded={expanded}
          onClick={() => setExpanded((x) => !x)}
        >
          {expanded ? <ChevronLeft size={16} aria-hidden /> : '+' + (items.length - limit)}
        </button>
      )}
    </span>
  )
}
