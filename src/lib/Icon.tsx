import type { ComponentPropsWithRef, ForwardRefExoticComponent } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bell,
  Bookmark,
  CalendarDays,
  Camera,
  Check,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Clock,
  Cloud,
  CloudRain,
  CloudSun,
  Compass,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Folder,
  Heart,
  House,
  Image,
  Info,
  Leaf,
  Link,
  LoaderCircle,
  Mail,
  MapPin,
  Menu,
  Minus,
  Moon,
  Mountain,
  Music,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Share2,
  Sparkles,
  Star,
  Sun,
  TrainFront,
  Trash2,
  Upload,
  User,
  Users,
  Volume2,
  X,
} from 'lucide-react'

// Keep the built-in palette tree-shakable at the lucide module boundary.
// Consumers can pass any other Lucide component directly.
const glyphs = {
  'arrow-down': ArrowDown,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  bell: Bell,
  bookmark: Bookmark,
  'calendar-days': CalendarDays,
  camera: Camera,
  check: Check,
  'circle-alert': CircleAlert,
  'circle-check': CircleCheck,
  'circle-help': CircleHelp,
  clock: Clock,
  cloud: Cloud,
  'cloud-rain': CloudRain,
  'cloud-sun': CloudSun,
  compass: Compass,
  copy: Copy,
  download: Download,
  'external-link': ExternalLink,
  eye: Eye,
  'file-text': FileText,
  folder: Folder,
  heart: Heart,
  house: House,
  image: Image,
  info: Info,
  leaf: Leaf,
  link: Link,
  'loader-circle': LoaderCircle,
  mail: Mail,
  'map-pin': MapPin,
  menu: Menu,
  minus: Minus,
  moon: Moon,
  mountain: Mountain,
  music: Music,
  pause: Pause,
  pencil: Pencil,
  play: Play,
  plus: Plus,
  'refresh-cw': RefreshCw,
  search: Search,
  send: Send,
  settings: Settings,
  'share-2': Share2,
  sparkles: Sparkles,
  star: Star,
  sun: Sun,
  'train-front': TrainFront,
  'trash-2': Trash2,
  upload: Upload,
  user: User,
  users: Users,
  'volume-2': Volume2,
  x: X,
} as const
// Expose the supported names and SVG contract without leaking the icon
// package's internal element types into every React 19 consumer.
function namesOf<Name extends string>(map: Record<Name, unknown>): readonly Name[] {
  return Object.freeze(Object.keys(map) as Name[])
}
export const iconNames = /* @__PURE__ */ namesOf(glyphs)
export type IconName = (typeof iconNames)[number]
type IconGlyph = ForwardRefExoticComponent<
  Omit<ComponentPropsWithRef<'svg'>, 'size'> & { size?: number | string; absoluteStrokeWidth?: boolean }
>
export type IconProps = Omit<ComponentPropsWithRef<'svg'>, 'name' | 'children' | 'size'> & {
  name: IconName | IconGlyph
  size?: number | string
  spin?: boolean
  rotate?: number
  label?: string
}
export function Icon({
  name,
  size = 20,
  spin = false,
  rotate = 0,
  label,
  'aria-label': ariaLabel = label,
  'aria-labelledby': by,
  'aria-hidden': hidden,
  role,
  style,
  className,
  ...props
}: IconProps) {
  const Glyph = typeof name === 'string' ? (Object.hasOwn(glyphs, name) ? glyphs[name] : CircleHelp) : name
  const accessible = !!(ariaLabel || by)
  return (
    <Glyph
      {...props}
      size={size}
      focusable="false"
      aria-label={ariaLabel}
      aria-labelledby={by}
      aria-hidden={hidden ?? (accessible ? undefined : true)}
      role={role ?? (accessible ? 'img' : undefined)}
      className={['yuani-icon', className].filter(Boolean).join(' ')}
      data-spin={spin || undefined}
      style={{ rotate: (Number.isFinite(rotate) ? rotate : 0) + 'deg', ...style }}
    />
  )
}
