import { useState } from 'react'
import { Mountain, Footprints, Bookmark, BookmarkCheck } from 'lucide-react'
import { Card, WordCloudChart, Button, Segmented } from '../../lib/Primitives.tsx'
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

const routes = {
  山地: '竹海 红枫 晨雾 杉林 索桥 山脊 峡谷 云海 杜鹃 山泉 峰顶 露营 梯田 溪流 高山草甸 石阶 苔藓 瀑布 山茶 古寺 山谷 鸟鸣 观星 松果',
  海岸: '灯塔 碎浪 礁石 落日 白帆 渔港 潮汐 细沙 海湾 观鸟 码头 盐田 椰林 蓝洞 海风 瞭望台 沙洲 板道 风车 海崖 赶海 浮潜 贝壳 海岛',
  湖区: '白鹭 莲池 栈桥 倒影 芦苇 湿地 荷花 林荫 野鸭 莲叶 画舫 荷塘 骑行 河口 绿道 溪谷 观鸟台 荡舟 柳堤 孤岛 晨露 香樟 水鸟 花田',
}
export default function TrailCloud() {
  const [filter, change] = useState<keyof typeof routes>('山地'),
    [index, pick] = useState(0),
    [saved, save] = useState<string[]>([])
  const zone = Object.keys(routes).indexOf(filter)
  const data = routes[filter]
    .split(' ')
    .map((label, i) => ({ label, value: Math.round(228 / (1 + i * 0.3)) + (((i + 1) * zone * 3) % 13) }))
  const item = data[index],
    name = item.label + ['环线', '小径', '古道', '步道'][index % 4]
  const chosen = saved.includes(name)
  return (
    <Card style={grid}>
      <div style={row}>
        <Mountain size={19} color="#127d6e" />
        <strong style={{ marginRight: 'auto' }}>游记索引</strong>
        <Segmented
          options={Object.keys(routes)}
          aria-label="地貌"
          value={filter}
          onChange={(v) => {
            change(v as keyof typeof routes)
            pick(0)
          }}
        />
      </div>
      <WordCloudChart
        data={data}
        aria-label="步道关键词"
        rotation="mixed"
        shape="rect"
        seed={zone + 1}
        colors={['#00695e', '#246e9b', '#8555a6', '#79802a']}
        unit=" 篇"
        height={235}
        selected={index}
        onSelect={pick}
      />
      <div style={panel}>
        <div style={{ display: 'grid', gap: 7 }}>
          <strong style={row}>
            <Footprints size={16} />
            {name}
          </strong>
          <span style={quiet}>
            {(((index * 13 + zone * 7) % 46) / 10 + 2.8).toFixed(1)} km · {item.value} 篇游记
          </span>
        </div>
        <Button
          variant="secondary"
          aria-pressed={chosen}
          onClick={() => save(chosen ? saved.filter((s) => s !== name) : [...saved, name])}
        >
          {chosen ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
          {chosen ? '已收藏' : '收藏步道'}
        </Button>
      </div>
      <span style={quiet}>
        {saved.length ? '已收藏 · ' + saved.join('、') : '选择感兴趣的景色，把对应步道加入收藏。'}
      </span>
    </Card>
  )
}
