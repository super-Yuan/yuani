import { useEffect, useRef, useState } from 'react'
import { AudioLines, Play, Pause, Volume2, VolumeX } from 'lucide-react'
import { Card, RoseChart, Segmented, Slider, Button } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

export default function BeatRose() {
  const [bpm, tempo] = useState('96'),
    [strength, edit] = useState([9, 3, 5, 3, 8, 3, 6, 4]),
    [active, pick] = useState(0),
    [playing, play] = useState(false),
    [audio, sound] = useState(false)
  const ctx = useRef<AudioContext | null>(null)
  useEffect(
    () => () => {
      void ctx.current?.close()
    },
    [],
  )
  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => pick((i) => (i + 1) % 8), 60000 / Number(bpm))
    return () => clearInterval(t)
  }, [playing, bpm])
  useEffect(() => {
    const c = ctx.current
    if (!playing || !c || !audio) return
    const oscillator = c.createOscillator(),
      gain = c.createGain(),
      now = c.currentTime
    oscillator.frequency.value = active === 0 ? 880 : 540
    gain.gain.setValueAtTime(0.012 * strength[active], now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.105)
    oscillator.connect(gain).connect(c.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.11)
    return () => {
      oscillator.disconnect()
      gain.disconnect()
    }
  }, [active, audio, playing, strength])
  return (
    <Card style={grid}>
      <div style={row}>
        <AudioLines color="#745bcb" size={19} />
        <strong style={{ marginRight: 'auto' }}>八拍练习</strong>
        <Segmented aria-label="每分钟拍数" options={['72', '96', '120']} value={bpm} onChange={tempo} />
        <span style={quiet}>BPM</span>
      </div>
      <RoseChart
        data={strength.map((value, i) => ({
          label: '第' + (i + 1) + '拍',
          value,
          color: i % 4 === 0 ? '#784fca' : i % 2 === 0 ? '#447eda' : '#4bafbf',
        }))}
        aria-label="节拍强度"
        max={10}
        height={264}
        innerRadius={0.37}
        scale="radius"
        legend={false}
        selected={active}
        onSelect={(i) => {
          play(false)
          pick(i)
        }}
      />
      <div style={panel}>
        <strong>
          第 {active + 1} 拍 · {strength[active]} / 10
        </strong>
        <div style={row}>
          <Button
            variant="secondary"
            aria-label={audio ? '关闭节拍声' : '开启节拍声'}
            aria-pressed={audio}
            onClick={() => {
              if (!audio) {
                ctx.current ??= new AudioContext()
                void ctx.current.resume()
              }
              sound(!audio)
            }}
          >
            {audio ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </Button>
          <Button onClick={() => play(!playing)}>
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? '暂停' : '播放'}
          </Button>
        </div>
        <div style={{ width: '100%' }}>
          <Slider
            aria-label="重音强度"
            value={strength[active]}
            min={1}
            max={10}
            step={1}
            onChange={(v) => {
              play(false)
              edit(strength.map((n, i) => (active === i ? v : n)))
            }}
          />
        </div>
      </div>
      <span style={quiet}>选拍后调整重音。默认静音，可打开节拍声跟练。</span>
    </Card>
  )
}
