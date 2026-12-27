import { useState } from 'react'
import { FolderOpen, Grid2x2, Paintbrush, Palette, Shapes, SquareDashed } from 'lucide-react'
import { Badge, Button, Card, Tree } from '../../lib/Primitives.tsx'

const folders = [
  {
    value: 'tokens',
    label: '设计变量',
    children: [
      { value: 'colors', label: '品牌色板', icon: <Palette size={16} /> },
      { value: 'radii', label: '圆角规范', icon: <SquareDashed size={16} /> },
    ],
  },
  {
    value: 'brand',
    label: '品牌素材',
    children: [
      { value: 'symbol', label: '图形标志', icon: <Shapes size={16} /> },
      { value: 'app', label: '应用图标', icon: <Grid2x2 size={16} /> },
    ],
  },
]
const colors = ['#285dea', '#16bba6', '#9271f5', '#ffb23e']

export default function FileTree() {
  const [file, select] = useState('colors')
  const [open, expand] = useState(['tokens'])
  const folder = folders.find(
    (entry) => entry.value === file || entry.children.some((child) => child.value === file),
  )!
  const current = folder.children.find((child) => child.value === file)
  const all = open.length === folders.length
  return (
    <Card style={{ containerType: 'inline-size' }}>
      <style>{`
        .asset-tree-layout { display:grid; margin-top:16px; grid-template-columns: minmax(160px,1fr) minmax(0,1.15fr); gap:16px }
        .asset-tree-preview {display:grid; align-content:center; justify-items:center; gap:12px; padding:16px 10px; background:var(--yuani-canvas); border-radius:10px}
        @container (max-width:352px) { .asset-tree-layout {grid-template-columns:minmax(0,1fr)} }
        @media (prefers-reduced-motion:no-preference) {
          .asset-tree-preview > * {animation:asset-preview-in .3s var(--yuani-ease-out)}
          @keyframes asset-preview-in {from{opacity:.3;translate:0 4px}}
        }
      `}</style>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <Paintbrush size={18} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>设计资源</strong>
        <Button variant="secondary" onClick={() => expand(all ? [] : folders.map((entry) => entry.value))}>
          {all ? '收起全部' : '展开全部'}
        </Button>
      </div>
      <div className="asset-tree-layout">
        <Tree
          items={folders}
          value={file}
          onChange={select}
          expanded={open}
          onExpandedChange={expand}
          aria-label="资源目录"
        />
        <div className="asset-tree-preview" key={file} role="status">
          {file === 'colors' || file === 'radii' ? (
            <div style={{ display: 'flex', gap: 5 }} aria-hidden>
              {colors.map((color, i) => (
                <span
                  key={color}
                  style={{
                    width: 26,
                    height: 50,
                    borderRadius: file === 'colors' ? 7 : [0, 6, 10, 14][i],
                    background: file === 'colors' ? color : 'var(--yuani-primary)',
                  }}
                />
              ))}
            </div>
          ) : !current ? (
            <FolderOpen color="var(--yuani-primary)" size={40} aria-hidden />
          ) : file === 'symbol' ? (
            <Shapes color="var(--yuani-primary)" size={44} aria-hidden />
          ) : (
            <Grid2x2
              size={28}
              aria-hidden
              style={{
                padding: 12,
                boxSizing: 'content-box',
                borderRadius: 14,
                color: 'var(--yuani-on-primary)',
                background: 'var(--yuani-primary)',
              }}
            />
          )}
          <strong>{current?.label ?? folder.label}</strong>
          <Badge tone="primary">
            {!current
              ? '2 个文件'
              : file === 'colors'
                ? '4 个颜色变量'
                : file === 'radii'
                  ? '0 / 6 / 10 / 14 px'
                  : file === 'app'
                    ? 'PNG · 512 px'
                    : 'SVG · 矢量图'}
          </Badge>
        </div>
      </div>
    </Card>
  )
}
