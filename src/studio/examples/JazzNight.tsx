import { useState, useId, useRef } from 'react'
import { Check, ChevronDown, Compass, Download, Music2, Ticket } from 'lucide-react'
import {
  Affix,
  Badge,
  Button,
  Card,
  Divider,
  FloatButton,
  Form,
  FormField,
  Grid,
  Input,
  Space,
  Tour,
  Typography,
} from '../../lib/Primitives.tsx'

const sets = [
  {
    name: '落日摇摆',
    time: '17:30',
    accent: '#fe7f47',
    ink: '#222446',
    album: 'Swing',
    band: '黄昏三重奏',
    parts: '钢琴 · 贝斯 · 鼓',
  },
  {
    name: '雾蓝漫步',
    time: '19:30',
    accent: '#74e4d9',
    ink: '#1f2860',
    album: 'Blues',
    band: '蓝湾四重奏',
    parts: '萨克斯 · 钢琴 · 贝斯 · 鼓',
  },
  {
    name: '午夜即兴',
    time: '21:00',
    accent: '#f8b7e1',
    ink: '#382153',
    album: 'Bop',
    band: '月台五重奏',
    parts: '小号 · 萨克斯 · 吉他 · 贝斯 · 鼓',
  },
]
function Artwork({ index, guest }: { index: number; guest?: string }) {
  const { name, time, accent, ink, album, band } = sets[index]
  const cream = '#fff0ce'
  return (
    <svg
      key={index}
      className="jazz-print"
      role="img"
      aria-label={name + ' · ' + band + (guest ? ' · ' + guest + ' 的纪念票' : ' 海报')}
      width="100%"
      viewBox={'0 0 420 ' + (guest ? 290 : 170)}
      fontFamily="sans-serif"
      style={{ display: 'block', borderRadius: 12 }}
    >
      <rect width="420" height="290" fill={cream} />
      <rect width="420" height="170" fill={ink} />
      <path d="M203 0H420V170H323Z" fill={accent} />
      <circle r="121" cx="332" cy="124" fill={cream} />
      <g className="jazz-record">
        <circle cx="332" cy="124" r="113" fill="#10172d" />
        {Array.from({ length: 13 }, (_, i) => (
          <circle key={i} cx="332" cy="124" r={45 + i * 5.2} fill="none" stroke="#45506b" strokeWidth="1" />
        ))}
        <path
          d="M332 124L404 39A112 112 0 0 1 440 95ZM332 124L260 209A112 112 0 0 1 224 153Z"
          opacity=".16"
          fill={cream}
        />
        <circle cx="332" cy="124" r="40" fill={accent} />
        <circle cx="332" cy="124" r="32" fill="none" stroke={ink} />
        <circle cx="332" cy="124" r="7" fill={ink} />
        <path fill={ink} d="M307 111q25-28 50 0Z" />
      </g>
      <g fill={cream} fontWeight="900">
        <text x="21" y="27" fontSize="11" letterSpacing="3">
          YUANI · LIVE 06
        </text>
        <text x="17" y="95" fontSize="81" letterSpacing="-6" fontFamily="Georgia, serif" fontStyle="italic">
          Jazz
        </text>
        <text x="24" y="127" fontSize="18" fill={accent} letterSpacing="3">
          {album.toUpperCase()} / {time}
        </text>
        <path d="M190 24l5 16 16 5-16 5-5 16-5-16-16-5 16-5ZM226 54l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" />
      </g>
      <g transform="translate(0 145)">
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={i * 16} width="14" height="25" fill={cream} />
        ))}
        {Array.from(
          { length: 15 },
          (_, i) =>
            i % 7 !== 2 && i % 7 !== 6 && <rect key={i} x={i * 16 + 10} width="10" height="15" fill={ink} />,
        )}
      </g>
      <path fill={accent} d="M386 22h34v11h-24l-24 74-9-3Z" />
      <rect x="354" y="94" width="16" height="29" rx="3" fill={cream} transform="rotate(20 362 109)" />
      {guest && (
        <g fill={ink}>
          <rect y="170" width="420" height="120" fill={cream} />
          <text x="20" y="204" fontWeight="700" fontSize="17">
            {band} · {name}
          </text>
          <text x="20" y="237" fontSize="21" fontWeight="700">
            {guest}
          </text>
          <text x="20" y="270" fontSize="14">
            06 / 18　{time}　回声音乐厅　·　纪念票
          </text>
          <path stroke={ink} d="M308 170V290" strokeDasharray="4 5" opacity=".45" />
          <text x="364" textAnchor="middle" y="204" letterSpacing="1" fontSize="11">
            ADMIT ONE
          </text>
          <text x="364" textAnchor="middle" y="247" fontSize="38" fontWeight="700">
            {'0' + (index + 1)}
          </text>
          <text x="364" textAnchor="middle" y="270" fontSize="12">
            仅供纪念
          </text>
        </g>
      )}
    </svg>
  )
}
export default function JazzNight() {
  const [index, choose] = useState(0)
  const [guest, issue] = useState('')
  const [list, toggle] = useState(false)
  const [guide, start] = useState(false)
  const sessions = useRef<HTMLDivElement>(null),
    form = useRef<HTMLFormElement>(null),
    submit = useRef<HTMLButtonElement>(null),
    print = useRef<HTMLDivElement>(null)
  const id = useId()
  const set = sets[index]
  function save() {
    const svg = print.current?.querySelector('svg')
    if (!svg) return
    const copy = svg.cloneNode(true) as SVGSVGElement
    copy.setAttribute('width', '1260')
    copy.setAttribute('height', '870')
    const file = new Blob([new XMLSerializer().serializeToString(copy)], {
      type: 'image/svg+xml;charset=utf-8',
    })
    const link = document.createElement('a')
    link.download = '爵士之夜-' + set.name + '.svg'
    link.href = URL.createObjectURL(file)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <Card style={{ padding: 0, position: 'relative' }}>
      <style>{`
 .jazz-player{max-height:532px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scroll-padding-top:64px;border-radius:inherit}
 .jazz-player:focus-visible{outline:2px solid var(--yuani-primary);outline-offset:2px}
 .jazz-player .yuani-grid .yuani-button{padding:10px 2px;flex-direction:column;gap:2px;height:auto}
 .jazz-set{display:grid;grid-template-rows:0fr}
 .jazz-set[data-open]{grid-template-rows:1fr}
 .jazz-header{padding:16px 18px 12px}
 .jazz-main{padding:4px 18px 18px}
 .jazz-foot{padding:14px 14px 14px 18px;border-top:1px solid var(--yuani-border);min-height:76px;box-sizing:border-box;display:flex;align-items:center}
 .jazz-foot .yuani-float{inset-inline-end:14px;bottom:14px}
 .jazz-foot>.yuani-button{padding-inline:12px;height:42px}
 @media(prefers-reduced-motion:no-preference){
 .jazz-set{transition:grid-template-rows .35s var(--yuani-ease-out)}
 .jazz-toggle svg{transition:rotate var(--yuani-duration-base) var(--yuani-ease-out)}
 .jazz-print{animation:jazz-show .5s var(--yuani-ease-out)}
 .jazz-record{transform-origin:332px 124px;animation:jazz-spin 15s linear infinite}
 .jazz-ticket{animation:jazz-ticket-in .54s var(--yuani-ease-out)}
 @keyframes jazz-show{from{opacity:.5;scale:.975}}
 @keyframes jazz-spin{to{rotate:360deg}}
 @keyframes jazz-ticket-in{from{opacity:0;transform:translateY(-6px) rotate(-1.2deg) scale(.98)}}
 }`}</style>
      {guest ? (
        <Space className="jazz-ticket" direction="vertical" size="lg" style={{ padding: 18 }}>
          <Space>
            <Check aria-hidden size={19} color="var(--yuani-success-text)" />
            <Typography variant="subtitle" role="status">
              纪念票已生成
            </Typography>
          </Space>
          <div ref={print}>
            <Artwork index={index} guest={guest} />
          </div>
          <Typography variant="caption" tone="muted">
            这是本地生成的纪念票，不含真实入场凭证。
          </Typography>
          <Space justify="space-between">
            <Button variant="secondary" onClick={() => issue('')}>
              再做一张
            </Button>
            <Button onClick={save}>
              <Download size={15} aria-hidden />
              下载纪念票
            </Button>
          </Space>
        </Space>
      ) : (
        <>
          <div className="jazz-player" role="region" aria-label="演出信息" tabIndex={0}>
            <Affix>
              <Space className="jazz-header" size="sm" justify="space-between">
                <Space>
                  <Music2 size={19} color="var(--yuani-primary)" aria-hidden />
                  <Typography variant="subtitle">爵士之夜</Typography>
                </Space>
                <Badge tone="primary">06 / 18 · {set.time}</Badge>
              </Space>
            </Affix>
            <Space direction="vertical" size="lg" className="jazz-main">
              <Artwork index={index} />
              <div ref={sessions}>
                <Grid columns={3} gap={8} role="group" aria-label="演出场次">
                  {sets.map((item, i) => (
                    <Button
                      key={item.name}
                      aria-pressed={index === i}
                      variant={index === i ? 'primary' : 'secondary'}
                      onClick={() => choose(i)}
                    >
                      <strong style={{ fontSize: 13 }}>{item.name}</strong>
                      <span style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{item.time}</span>
                    </Button>
                  ))}
                </Grid>
                <Space justify="space-between" style={{ marginTop: 10 }} role="status">
                  <Typography variant="caption" strong>
                    {set.band}
                  </Typography>
                  <Button
                    className="jazz-toggle"
                    aria-expanded={list}
                    variant="secondary"
                    style={{ fontSize: 13, height: 30, minHeight: 30, paddingInline: 9 }}
                    onClick={() => toggle(!list)}
                  >
                    {list ? '收起曲目' : '查看曲目'}
                    <ChevronDown size={14} style={{ rotate: list ? '180deg' : undefined }} aria-hidden />
                  </Button>
                </Space>
                <div className="jazz-set" data-open={list || undefined} aria-hidden={!list}>
                  <div style={{ overflow: 'hidden' }}>
                    <Space
                      direction="vertical"
                      style={{
                        background: 'var(--yuani-canvas)',
                        padding: 14,
                        marginTop: 10,
                        borderRadius: 10,
                      }}
                    >
                      <Typography variant="caption" tone="muted">
                        {set.parts}
                      </Typography>
                      {[
                        ['黄昏的散步', '橙色列车', '晚霞圆舞曲'],
                        ['薄雾之下', '外滩的蓝调', '归航'],
                        ['过站不停', '月光回声', '午夜独奏'],
                      ][index].map((title, i) => (
                        <Space key={title}>
                          <Typography tone="muted" variant="caption">
                            0{i + 1}
                          </Typography>
                          <strong>{title}</strong>
                        </Space>
                      ))}
                    </Space>
                  </div>
                </div>
              </div>
              <Divider variant="dashed">纪念票署名</Divider>
              <Form
                ref={form}
                id={id}
                aria-label="纪念票署名"
                validate={(data) => ({
                  guest: String(data.get('guest') ?? '').trim() ? '' : '请填写观众名。',
                })}
                onFinish={(data) => issue(String(data.get('guest')).trim())}
              >
                <FormField name="guest" label="观众名" required hint="最多 10 个字，仅印在你的纪念票上。">
                  <Input maxLength={10} placeholder="填写名字或昵称" />
                </FormField>
              </Form>
            </Space>
          </div>
          <div className="jazz-foot">
            <Button type="submit" form={id} ref={submit}>
              <Ticket size={16} aria-hidden />
              生成纪念票
            </Button>
            <FloatButton
              position="absolute"
              icon={<Compass size={19} aria-hidden />}
              extended
              label="看引导"
              variant="secondary"
              onClick={() => start(true)}
            />
          </div>
          <Tour
            open={guide}
            onOpenChange={start}
            steps={[
              {
                target: sessions,
                title: '挑选一场演出',
                description: '三场演出的曲风和阵容各不相同，选好后海报也会变色。',
              },
              { target: form, title: '为纪念票署名', description: '填入你的昵称，生成的票面会保留这行字。' },
              {
                target: submit,
                title: '带走今晚的旋律',
                description: '完成引导后填写观众名，再点这里生成纪念票。可下载 SVG 留念。',
                placement: 'top',
              },
            ]}
          />
        </>
      )}
    </Card>
  )
}
