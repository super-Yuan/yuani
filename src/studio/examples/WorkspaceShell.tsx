import { useState } from 'react'
import { Layout, Button, Card } from '../../lib/Primitives.tsx'

const spaces = [
  ['选题会', '封面定稿'],
  ['拍摄排期', '交付清单'],
]
export default function WorkspaceShell() {
  const [section, choose] = useState(0)
  const [page, go] = useState(0)
  const list = { display: 'grid', gap: 8 }
  return (
    <Card style={list}>
      <Layout
        header={<strong>制作中心</strong>}
        collapsible
        collapseBelow={520}
        storageKey="demo:studio:v1"
        sidebarWidth={100}
        secondaryWidth={130}
        sidebar={
          <div style={list}>
            {['策划', '执行'].map((name, i) => (
              <Button
                key={i}
                variant={section === i ? 'primary' : 'secondary'}
                onClick={() => {
                  choose(i)
                  go(0)
                }}
              >
                {name}
              </Button>
            ))}
          </div>
        }
        secondarySidebar={
          <div style={list}>
            {spaces[section].map((name, i) => (
              <Button
                key={name}
                variant="secondary"
                aria-pressed={page === i}
                style={{
                  whiteSpace: 'normal',
                  height: 'auto',
                  minHeight: 36,
                  padding: 4,
                  color: page === i ? 'var(--yuani-primary)' : undefined,
                }}
                onClick={() => go(i)}
              >
                {name}
              </Button>
            ))}
          </div>
        }
      >
        <strong>{spaces[section][page]}</strong>
        <p>
          {
            [
              ['敲定主题与受访人，整理采访大纲。', '核对标题、配色与出版信息。'],
              ['协调摄影棚档期，通知参与成员。', '检查音视频、字幕和成片版本。'],
            ][section][page]
          }
        </p>
      </Layout>
      <span>宽度不足 520px 时自动收起。桌面端手动折叠的偏好保存在本机。</span>
    </Card>
  )
}
