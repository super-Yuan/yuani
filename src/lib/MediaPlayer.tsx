import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react'
import {
  Captions,
  LoaderCircle,
  Maximize,
  Minimize,
  Music2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { Button, Select } from './Elements.tsx'
import { Slider } from './Slider.tsx'

export type MediaCue = { start: number; end: number; text: string }
type PlayerProps = {
  src: string
  title: string
  subtitle?: string
  preload?: 'none' | 'metadata' | 'auto'
  defaultVolume?: number
  defaultRate?: number
  defaultMuted?: boolean
  loop?: boolean
  onLoopChange?: (loop: boolean) => void
  onPlay?: () => void
  onPause?: () => void
  onEnded?: () => void
  onTimeUpdate?: (seconds: number) => void
  onError?: (error: MediaError | null) => void
  disabled?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
export type AudioPlayerProps = PlayerProps & { ref?: Ref<HTMLAudioElement>; artwork?: ReactNode }
export type VideoPlayerProps = PlayerProps & {
  ref?: Ref<HTMLVideoElement>
  poster?: string
  captions?: readonly MediaCue[]
  defaultCaptions?: boolean
}

function clock(n: number) {
  const s = Math.floor(Math.max(0, n))
  const hours = Math.floor(s / 3600)
  return (
    (hours ? hours + ':' : '') +
    String(Math.floor(s / 60) % 60).padStart(2, '0') +
    ':' +
    String(s % 60).padStart(2, '0')
  )
}
const rates = [0.5, 0.75, 1, 1.25, 1.5, 2]
const volumeOf = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 1)

export function AudioPlayer({ ref, ...props }: AudioPlayerProps) {
  const el = useRef<HTMLAudioElement>(null)
  useImperativeHandle(ref, () => el.current!, [props.src])
  return <Player {...props} key={props.src} video={false} media={el} />
}
export function VideoPlayer({ ref, ...props }: VideoPlayerProps) {
  const el = useRef<HTMLVideoElement>(null)
  useImperativeHandle(ref, () => el.current!, [props.src])
  return <Player {...props} key={props.src} video media={el} />
}

type Inner = PlayerProps & {
  video: boolean
  media: { current: HTMLMediaElement | null }
  artwork?: ReactNode
  poster?: string
  captions?: readonly MediaCue[]
  defaultCaptions?: boolean
}
function Player({
  media,
  video,
  artwork,
  poster,
  captions,
  defaultCaptions = true,
  src,
  title,
  subtitle,
  defaultMuted = false,
  defaultVolume = 1,
  defaultRate = 1,
  preload = 'metadata',
  loop,
  onLoopChange,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  onError,
  className,
  style,
  disabled = false,
  'aria-label': label,
}: Inner) {
  const root = useRef<HTMLDivElement>(null)
  const [time, tick] = useState(0)
  const [duration, lengthOf] = useState(0)
  const [playing, playState] = useState(false)
  const [waiting, wait] = useState(false)
  const [error, report] = useState('')
  const [muted, mute] = useState(defaultMuted)
  const [volume, setVolume] = useState(volumeOf(defaultVolume))
  const [speed, changeRate] = useState(rates.includes(defaultRate) ? defaultRate : 1)
  const [localLoop, repeat] = useState(false)
  const [show, toggle] = useState(defaultCaptions)
  const [canExpand, supports] = useState(false)
  const [full, expand] = useState(false)
  const looping = loop ?? localLoop
  const cue = show && captions?.find((c) => time >= c.start && time < c.end)
  const silent = muted || volume === 0
  const unavailable = !!error || !src
  const ended = duration > 0 && time >= duration && !playing
  const playLabel = playing ? '暂停' : ended ? '重新播放' : '播放'
  const state = useRef({ volume, muted, speed })
  useLayoutEffect(() => {
    const el = media.current!
    el.volume = state.current.volume
    el.muted = state.current.muted
    el.playbackRate = el.defaultPlaybackRate = state.current.speed
    // Release audio on unmount, including when only the source changes.
    return () => {
      el.pause()
    }
  }, [media])
  useEffect(() => {
    if (!video || !document.fullscreenEnabled || !root.current?.requestFullscreen) return
    supports(true)
    const sync = () => expand(document.fullscreenElement === root.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [video])
  useLayoutEffect(() => {
    if (disabled) media.current?.pause()
  }, [disabled, media])
  async function play() {
    const el = media.current
    if (!el || disabled || !src) return
    if (!el.paused) {
      el.pause()
      return
    }
    report('')
    try {
      await el.play()
    } catch (e) {
      if (el !== media.current || el.error || (e instanceof Error && e.name === 'AbortError')) return
      report('无法播放，请重试。')
      wait(false)
    }
  }
  function seek(value: number) {
    const el = media.current
    if (!el || !duration || disabled) return
    el.currentTime = Math.min(duration, Math.max(0, value))
    tick(el.currentTime)
  }
  function sound(value: number) {
    const el = media.current!
    el.volume = volumeOf(value)
    el.muted = false
    setVolume(el.volume)
    mute(false)
  }
  function silence() {
    const el = media.current!
    if (!el.volume) sound(0.6)
    else {
      el.muted = !el.muted
      mute(el.muted)
    }
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement === root.current) await document.exitFullscreen()
      else await root.current?.requestFullscreen()
    } catch {
      supports(false)
    }
  }
  function retry() {
    report('')
    media.current?.load()
    void play()
  }
  function readDuration() {
    const value = media.current?.duration ?? 0
    lengthOf(Number.isFinite(value) && value > 0 ? value : 0)
  }
  function syncTime() {
    const el = media.current
    if (!el) return
    tick(el.currentTime)
    onTimeUpdate?.(el.currentTime)
  }
  const events = {
    src: src || undefined,
    preload,
    loop: looping,
    'aria-label': title,
    onDurationChange: readDuration,
    onLoadedMetadata: readDuration,
    onTimeUpdate: syncTime,
    onPlay: () => {
      if (disabled) {
        media.current?.pause()
        return
      }
      playState(true)
      onPlay?.()
    },
    onPlaying: () => wait(false),
    onWaiting: () => wait(true),
    onCanPlay: () => wait(false),
    onPause: () => {
      playState(false)
      wait(false)
      onPause?.()
    },
    onEnded: () => {
      playState(false)
      wait(false)
      onEnded?.()
    },
    onError: () => {
      playState(false)
      wait(false)
      report('媒体加载失败')
      onError?.(media.current?.error ?? null)
    },
    onVolumeChange: () => {
      const el = media.current
      if (!el) return
      mute(el.muted)
      setVolume(el.volume)
    },
    onRateChange: () => {
      if (media.current) changeRate(media.current.playbackRate)
    },
  }
  const icon = (name: string, element: ReactNode, action: () => void, pressed?: boolean) => (
    <Button
      aria-label={name}
      variant="secondary"
      disabled={disabled || unavailable}
      className="yuani-player-icon"
      onClick={action}
      aria-pressed={pressed}
    >
      {element}
    </Button>
  )
  const action = (
    <Button
      className="yuani-player-main"
      aria-label={playLabel}
      disabled={disabled || unavailable}
      onClick={play}
    >
      <span key={playLabel} aria-hidden>
        {playing ? (
          <Pause size={18} fill="currentColor" />
        ) : ended ? (
          <RotateCcw size={18} />
        ) : (
          <Play size={17} fill="currentColor" />
        )}
      </span>
    </Button>
  )
  return (
    <div
      ref={root}
      role="group"
      aria-label={label ?? title}
      aria-disabled={disabled || undefined}
      className={['yuani-player', className].filter(Boolean).join(' ')}
      style={style}
      data-video={video || undefined}
      data-playing={(playing && !waiting) || undefined}
      data-full={full || undefined}
      onKeyDown={(e) => {
        if (disabled || unavailable || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented)
          return
        const target = e.target as HTMLElement
        if (target.closest('input,select,.yuani-select,[role=option]')) return
        switch (e.key.toLowerCase()) {
          case 'arrowleft':
            seek(time - 5)
            break
          case 'arrowright':
            seek(time + 5)
            break
          case 'm':
            silence()
            break
          case 'k':
            void play()
            break
          case 'f':
            if (video && canExpand) void fullscreen()
            else return
            break
          default:
            return
        }
        e.preventDefault()
        e.stopPropagation()
      }}
    >
      {video ? (
        <div className="yuani-player-screen">
          <video
            {...events}
            ref={(node) => {
              media.current = node
            }}
            poster={poster}
            playsInline
          />
          <button
            type="button"
            className="yuani-player-overlay"
            aria-label={playing ? '暂停视频' : '播放视频'}
            disabled={disabled || unavailable}
            onClick={play}
          >
            <span aria-hidden>
              {waiting && playing ? (
                <LoaderCircle className="yuani-player-loader" size={24} />
              ) : playing ? (
                <Pause size={22} fill="currentColor" />
              ) : (
                <Play size={22} fill="currentColor" />
              )}
            </span>
          </button>
          {cue && (
            <span className="yuani-player-caption" key={cue.start}>
              {cue.text}
            </span>
          )}
        </div>
      ) : (
        <audio
          {...events}
          ref={(node) => {
            media.current = node
          }}
        />
      )}
      <div className="yuani-player-controls">
        <div className="yuani-player-heading">
          {!video && (
            <span aria-hidden className="yuani-player-art">
              {artwork ?? <Music2 size={26} />}
            </span>
          )}
          <div className="yuani-player-title">
            <strong>{title}</strong>
            {subtitle && <small>{subtitle}</small>}
          </div>
          {!video && (
            <span className="yuani-player-meter" aria-hidden>
              {[7, 15, 23, 13, 19, 10].map((h, i) => (
                <i key={i} style={{ height: h, animationDelay: -(i * 173) + 'ms' }} />
              ))}
            </span>
          )}
        </div>
        {unavailable ? (
          <div className="yuani-player-error" role="alert">
            {src ? error : '请选择媒体文件'}
            {src && (
              <Button variant="secondary" disabled={disabled} onClick={retry}>
                重试
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="yuani-player-position">
              <time>{clock(time)}</time>
              <Slider
                aria-label="播放进度"
                min={0}
                max={duration}
                step={0.01}
                value={time}
                aria-valuetext={clock(time) + ' / ' + clock(duration)}
                disabled={disabled || !duration}
                onChange={seek}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                    e.preventDefault()
                    seek(time + (e.key === 'ArrowLeft' ? -5 : 5))
                  }
                }}
              />
              <time>{clock(duration)}</time>
            </div>
            <div className="yuani-player-buttons">
              {action}
              <div className="yuani-player-volume">
                {icon(
                  silent ? '取消静音' : '静音',
                  silent ? <VolumeX size={17} /> : <Volume2 size={17} />,
                  silence,
                )}
                <Slider
                  aria-label="音量"
                  min={0}
                  max={100}
                  value={silent ? 0 : Math.round(volume * 100)}
                  onChange={(v) => sound(v / 100)}
                  disabled={disabled}
                />
              </div>
              <Select
                aria-label="播放速度"
                disabled={disabled}
                value={String(speed)}
                onChange={(e) => {
                  const rate = Number(e.currentTarget.value)
                  media.current!.playbackRate = rate
                  changeRate(rate)
                }}
              >
                {(rates.includes(speed) ? rates : [...rates, speed]).map((rate) => (
                  <option key={rate} value={rate}>
                    {rate + '×'}
                  </option>
                ))}
              </Select>
              {icon(
                '循环播放',
                <Repeat size={16} />,
                () => {
                  if (loop === undefined) repeat(!looping)
                  onLoopChange?.(!looping)
                },
                looping,
              )}
              {video && !!captions?.length && icon('字幕', <Captions size={18} />, () => toggle(!show), show)}
              {video &&
                canExpand &&
                icon(
                  full ? '退出全屏' : '全屏',
                  full ? <Minimize size={16} /> : <Maximize size={16} />,
                  fullscreen,
                )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
