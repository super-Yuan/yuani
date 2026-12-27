import { useState } from 'react'
import { Radio, Mail } from 'lucide-react'
import { Card, WordCloudChart, Segmented } from '../../lib/Primitives.tsx'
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

const channels = {
  深夜: [
    '晚风把窗帘吹成了船帆',
    '月光刚好落在书页中间',
    '末班车上只剩下我和司机',
    '路灯一盏盏为我亮起',
    '老歌把我送回那年夏天',
    '屋顶上能听见远处的汽笛',
    '失眠的时候我会点开电台',
    '夜跑经过一条开满花的路',
    '厨房留着一碗热汤',
    '耳机里藏着整片星空',
    '小猫在膝头睡着了',
    '雨声像细小的鼓点',
    '朋友从海的那头打来电话',
    '唱片刚好转到这一首',
    '城市在脚下轻轻呼吸',
    '长街那头还有一家书店',
    '银河从山脊上升起',
    '灯火在江面上铺开',
  ],
  清晨: [
    '阳光在餐桌上摊开一张地图',
    '咖啡是清晨的第一首歌',
    '单车穿过满地梧桐叶',
    '面包出炉的香味飘到街角',
    '小狗在门口等我散步',
    '车站挤满带着晨露的人',
    '海鸥绕着港口打转',
    '闹钟响了三次才肯起床',
    '露水挂在花瓣边缘',
    '晨报还带着油墨香',
    '公园里有人练习口琴',
    '早市的第一篮橘子很甜',
    '白云停在对面的楼顶',
    '列车准时穿过平原',
    '茶香从杯口慢慢浮起来',
    '日出把屋顶染成金色',
    '小路尽头传来铃声',
    '风筝又飞上天空了',
  ],
}
export default function RadioCloud() {
  const [program, tune] = useState<keyof typeof channels>('深夜'),
    [index, pick] = useState(0)
  const lines = channels[program]
  const data = lines.map((s, i) => ({
    label: i === 2 && program === '深夜' ? '末班车' : s.slice(0, 2),
    value: Math.round(128 / (1 + i * 0.38)) + (program === '深夜' ? 0 : (i % 4) * 4),
  }))
  return (
    <Card style={grid}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.yw-letter{animation:yw-letter-in .38s var(--yuani-ease-out)}@keyframes yw-letter-in{from{opacity:0;transform:translateY(5px)}}}'
        }
      </style>
      <div style={row}>
        <Radio color="#5a59b7" size={20} />
        <strong style={{ marginRight: 'auto' }}>城市电台 · 来信</strong>
        <Segmented
          aria-label="节目时段"
          options={Object.keys(channels)}
          value={program}
          onChange={(v) => {
            tune(v as keyof typeof channels)
            pick(0)
          }}
        />
      </div>
      <WordCloudChart
        aria-label="听众来信热词"
        data={data}
        seed={program === '深夜' ? 3 : 8}
        maxFont={48}
        colors={
          program === '深夜'
            ? ['#5542ae', '#17649b', '#af477f', '#475cc7']
            : ['#b34622', '#217f65', '#a56314', '#206694']
        }
        height={253}
        unit=" 封"
        selected={index}
        onSelect={pick}
      />
      <div style={{ ...panel, alignItems: 'flex-start' }}>
        <Mail size={18} color="#6c65bb" />
        <div aria-live="polite" style={{ flex: '1 1 140px' }}>
          <div style={quiet}>
            {data[index].label} · {data[index].value} 封来信提到
          </div>
          <div
            key={lines[index]}
            className="yw-letter"
            style={{ fontSize: 16, lineHeight: 1.7, marginTop: 6 }}
          >
            「{lines[index]}。」
          </div>
        </div>
      </div>
      <span style={quiet}>点选关键词，读一封节目的听众来信。</span>
    </Card>
  )
}
