import { useState } from 'react'
import { Card, Citation, Button } from '../../lib/Primitives.tsx'
const highlights = ['以仲夏夜空为主题', '扫描票面二维码', '末班接驳车']
const text = [
  '01　夏夜观星活动手册',
  '活动以仲夏夜空为主题，包含天文讲座、星图制作和望远镜观测。馆内展览免费开放。',
  '02　集合安排',
  '请提前十五分钟抵达大厅，在签到台领取星图和分组手环。展厅入口设有储物柜。',
  '03　预约入场',
  '入场时扫描票面二维码，每张票仅限一人使用。团体预约请由领队统一核销。',
  '04　户外观测',
  '观测平台需要步行抵达，沿途设置低照度路灯。遇阴雨天气，活动改在球幕影院举行。',
  '05　离场交通',
  '南门外设临时乘车点，末班接驳车将于晚上十点半发车。上车前请清点随身物品。',
  '06　活动回访',
  '电子纪念票将在三个工作日内发送。回访期间可在小程序的活动记录里填写观测体验。',
].join('\n')
export default function CitationReader() {
  const [i, pick] = useState(1)
  const [locked, lock] = useState(false)
  return (
    <Card style={{ display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {['活动主题', '入场凭证', '返程安排'].map((name, n) => (
          <Button
            key={name}
            disabled={locked}
            variant={n === i ? 'primary' : 'secondary'}
            onClick={() => pick(n)}
          >
            {name}
          </Button>
        ))}
      </div>
      <Citation title="夏夜观星手册" content={text} quote={highlights[i]} disabled={locked} />
      <Button variant="secondary" onClick={() => lock(!locked)}>
        {locked ? '解除只读' : '只读模式'}
      </Button>
    </Card>
  )
}
