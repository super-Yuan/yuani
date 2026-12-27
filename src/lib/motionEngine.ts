import { motionQuery, reducedMotion } from './motion.ts'
import { bounded, motionTiming, type MotionOptions } from './motionFrames.ts'
import { watchLayout } from './motionLayout.ts'
import { groupClips } from './motionTracks.ts'
import { sharedTransition } from './motionShared.ts'
import { digitClips, formatDigits } from './motionDigits.ts'
import { watchScroll } from './motionScroll.ts'
import { watchTrigger } from './motionTriggers.ts'

// A single clock drives each group, including its leading delay and the last
// child's tail. A reversal reuses the current time rather than restarting.
export function createMotionPlayer(root: HTMLElement, hide: (value: boolean) => void) {
  let options: MotionOptions = {}
  let signature = ''
  let animations: Animation[] = []
  let timing = motionTiming(options)
  let keeps: boolean[] = []
  let stopScroll: (() => void) | undefined
  let scrollPosition = 0
  let digits: string | undefined
  const shared = sharedTransition(root)
  let length = 0
  let direction = 1
  let active = false
  let holdEnd = false
  let playing = false
  let frame = 0
  let layout: ReturnType<typeof watchLayout> | undefined
  let detach: (() => void) | undefined
  const media = window.matchMedia?.(motionQuery)
  const disabled = () => reducedMotion(root) || typeof root.animate !== 'function'
  const controlled = () => (Number.isFinite(options.progress) || !!options.scroll) && options.show !== false
  const position = () => bounded(Number(animations[0]?.currentTime) / length, 0, 1, 0)

  function cancel() {
    cancelAnimationFrame(frame)
    for (const item of animations) {
      item.onfinish = null
      item.cancel()
    }
    animations = []
    keeps = []
    if (digits != null) {
      for (const face of root.querySelectorAll('[data-motion-place] > [aria-hidden]')) face.textContent = ''
    }
    playing = false
  }

  function finish() {
    playing = false
    cancelAnimationFrame(frame)
    const enter = direction > 0
    if (!enter && options.show === false) hide(true)
    if (disabled() || !(enter ? holdEnd : options.trigger === 'inView' && options.show !== false)) cancel()
    else if (enter && options.timeline) {
      animations.forEach((item, i) => {
        if (!keeps[i]) item.cancel()
      })
    }
    if (controlled()) return
    options.onProgress?.(enter ? 1 : 0)
    options.onFinish?.(enter ? 'enter' : 'exit')
  }

  function tick() {
    if (!playing || !options.onProgress || options.paused || controlled()) return
    options.onProgress(position())
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    cancelAnimationFrame(frame)
    const speed = bounded(options.speed, 0.1, 4, 1)
    const rate = direction > 0 ? speed : (-speed * timing.duration) / Math.max(1, timing.exit)
    for (const animation of animations) {
      if (animation.playbackRate !== rate) animation.playbackRate = rate
      if (controlled()) {
        animation.pause()
        animation.currentTime = bounded(options.progress, 0, 1, disabled() ? 1 : scrollPosition) * length
      } else if (options.paused) animation.pause()
      else if (playing && animation.playState !== 'running') animation.play()
    }
    if (playing && options.onProgress && !options.paused && !controlled()) frame = requestAnimationFrame(tick)
  }

  function play(enter: boolean, restart = false, park = false, transfer?: Keyframe[], oldNumber?: string) {
    direction = enter ? 1 : -1
    if (restart) cancel()
    if (
      (disabled() && !controlled()) ||
      typeof root.animate !== 'function' ||
      !timing.duration ||
      (!enter && !timing.exit)
    ) {
      cancel()
      if (!park) finish()
      return
    }
    if (!animations.length) {
      const clips = transfer
        ? [{ target: root, keyframes: transfer, timing, at: 0, holdEnd: false }]
        : options.value != null && enter
          ? digitClips(root, options, oldNumber)
          : groupClips(root, options)
      keeps = clips.map((clip) => clip.holdEnd)
      holdEnd = keeps.some(Boolean)
      const delay = enter ? timing.delay : 0
      length = clips.reduce((max, clip) => Math.max(max, delay + clip.at + clip.timing.duration), 0)
      animations = clips.map(({ target, timing, at, keyframes }) => {
        const animation = target.animate(keyframes, {
          duration: timing.duration,
          delay: delay + at,
          endDelay: Math.max(0, length - timing.duration - delay - at),
          easing: timing.easing,
          fill: 'both',
        })
        animation.pause()
        animation.currentTime = enter ? 0 : length
        return animation
      })
    }
    if (park) return
    if (!animations.length) return finish()
    playing = true
    const master = animations[0]
    master.onfinish = () => {
      if (playing && master === animations[0] && !controlled() && master.playState === 'finished') finish()
    }
    sync()
  }

  function activate(enter: boolean) {
    if (options.show === false || active === enter || controlled()) return
    active = enter
    play(enter)
  }

  function reduce() {
    if (options.scroll) {
      if (animations.length) sync()
      return
    }
    if (!disabled()) return
    layout?.reset()
    if (controlled()) return
    if (playing) finish()
    else cancel()
  }
  media?.addEventListener?.('change', reduce)
  const observer = new MutationObserver(reduce)
  for (let node: HTMLElement | null = root; node; node = node.parentElement) {
    if (node.hasAttribute('data-yuani-motion') || node.classList.contains('yuani-config')) {
      observer.observe(node, {
        attributes: true,
        attributeFilter: ['data-yuani-motion'],
      })
    }
  }

  function update(next: MotionOptions) {
    const previous = options
    const first = !signature
    const wasControlled = controlled()
    const id = JSON.stringify([
      next.trigger,
      next.preset,
      next.frames,
      next.stagger,
      next.duration,
      next.exitDuration,
      next.delay,
      next.easing,
      next.spring,
      next.path,
      next.rotateAlongPath,
      next.sharedId,
      next.timeline,
      next.scroll,
      next.value != null,
    ])
    const changed = signature !== id
    const replay = previous.replayKey !== next.replayKey
    options = next
    signature = id
    if (changed) timing = motionTiming(next)
    if (changed || previous.show !== next.show) {
      stopScroll?.()
      stopScroll = undefined
      if (next.scroll && next.show !== false) {
        stopScroll = watchScroll(root, next.scroll, (fraction) => {
          scrollPosition = fraction
          if (!options.paused && !Number.isFinite(options.progress)) {
            sync()
            options.onProgress?.(fraction)
          }
        })
      }
    }
    if (previous.layout !== next.layout) {
      layout?.destroy()
      layout = next.layout ? watchLayout(root, () => options, disabled) : undefined
    }
    if (
      first ||
      previous.trigger !== next.trigger ||
      previous.once !== next.once ||
      previous.show !== next.show ||
      wasControlled !== controlled()
    ) {
      detach?.()
      active = false
      detach = watchTrigger(root, next, activate)
    }
    const transfer = next.sharedId && next.show !== false ? shared.update(next.sharedId, playing) : undefined
    if (!next.sharedId || next.show === false) shared.release()
    const oldNumber = digits
    digits = next.value == null ? undefined : formatDigits(next)
    if (next.show === false) {
      if (first) hide(true)
      else if (previous.show !== false) play(false)
      else if (playing && (next.speed !== previous.speed || next.paused !== previous.paused)) sync()
      return
    }
    if (previous.show === false) hide(false)
    if (next.sharedId) {
      if (transfer) play(true, true, false, transfer)
      else if (playing && (previous.paused !== next.paused || previous.speed !== next.speed)) sync()
      else if (changed) cancel()
      return
    }
    if (digits != null && (oldNumber !== digits || replay || changed)) {
      if (first && !controlled()) return
      play(true, true, false, undefined, replay ? undefined : oldNumber)
      return
    }
    if (controlled()) {
      if (changed || !animations.length || !wasControlled) play(true, true)
      else if (previous.progress !== next.progress || previous.paused !== next.paused) {
        sync()
        if (next.scroll && !next.paused && !Number.isFinite(next.progress)) next.onProgress?.(scrollPosition)
      }
    } else if (replay && !first) {
      play(true, true)
    } else if (previous.show === false) {
      play(true, changed)
    } else if (changed) {
      cancel()
      if (next.trigger === 'inView' && typeof IntersectionObserver === 'function') play(true, true, !active)
      else if (next.trigger !== 'manual' && next.trigger !== 'hover' && next.trigger !== 'press') play(true)
      else if (active) play(true)
    } else if (
      wasControlled ||
      (playing &&
        (previous.paused !== next.paused ||
          previous.speed !== next.speed ||
          Boolean(previous.onProgress) !== Boolean(next.onProgress)))
    ) {
      if (animations.length && !disabled()) sync()
      else if (wasControlled) play(true)
    }
  }

  return {
    update,
    destroy() {
      shared.release()
      stopScroll?.()
      cancel()
      detach?.()
      layout?.destroy()
      observer.disconnect()
      media?.removeEventListener?.('change', reduce)
    },
  }
}
